import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

import {
  ContentTypeAppJson,
  Endpoints,
  FetchMethods,
  HttpResponseCodes,
} from "@/constants/fetchConstants";
import { BodyWeightEntry } from "@/utils/bodyWeight";

export interface WeightChanges {
  weightLbs?: number;
  loggedAt?: string;
}

const url = `${process.env.NEXT_PUBLIC_BACKEND}/${Endpoints.BodyWeight}`;

const newestFirst = (a: BodyWeightEntry, b: BodyWeightEntry) =>
  b.loggedAt.localeCompare(a.loggedAt) || b.id - a.id;

/** Loads the user's weight entries, newest first, and adds, edits and deletes them. */
export function useBodyWeights() {
  const { data: session } = useSession();
  const router = useRouter();
  const token = session?.user?.authToken;

  const [entries, setEntries] = useState<BodyWeightEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  // The login token has expired: the home page signs the user out
  const redirectIfExpired = useCallback(
    (status: number) => {
      const isExpired =
        status === HttpResponseCodes.Unauthorized ||
        status === HttpResponseCodes.Forbidden;
      if (isExpired) router.replace("/");
    },
    [router],
  );

  useEffect(() => {
    if (!token) return;
    let isCurrent = true; // Ignore the response if the page closes first

    const load = async () => {
      try {
        const response = await fetch(url, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!isCurrent) return;
        if (!response.ok) {
          redirectIfExpired(response.status);
          throw new Error(`Status ${response.status}`);
        }

        const data: BodyWeightEntry[] = await response.json();
        if (isCurrent) {
          setEntries(data);
          setLoadFailed(false);
        }
      } catch (err) {
        console.error("Error loading weights:", err);
        if (isCurrent) setLoadFailed(true);
      } finally {
        if (isCurrent) setLoading(false);
      }
    };

    load();

    return () => {
      isCurrent = false;
    };
  }, [token, redirectIfExpired]);

  /** Sends a change. Returns an error message, or null when it worked. */
  const send = async (
    request: { method: FetchMethods; path?: string; body?: WeightChanges },
    failed: string,
    onSuccess: (response: Response) => Promise<void> | void,
  ): Promise<string | null> => {
    try {
      const response = await fetch(url + (request.path ?? ""), {
        method: request.method,
        headers: { ...ContentTypeAppJson, Authorization: `Bearer ${token}` },
        body: request.body && JSON.stringify(request.body),
      });

      if (!response.ok) {
        redirectIfExpired(response.status);
        // Only a 400 carries a message meant for the user
        if (response.status !== HttpResponseCodes.BadRequest) return failed;
        return (await response.json()).error ?? failed;
      }

      await onSuccess(response);
      return null;
    } catch (err) {
      console.error(failed, err);
      return failed;
    }
  };

  const addWeight = (weightLbs: number, loggedAt: string) =>
    send(
      { method: FetchMethods.POST, body: { weightLbs, loggedAt } },
      "Couldn't save your weight. Please try again.",
      async (response) => {
        const entry: BodyWeightEntry = await response.json();
        setEntries((prev) => [...prev, entry].sort(newestFirst));
      },
    );

  const editWeight = (id: number, changes: WeightChanges) =>
    send(
      { method: FetchMethods.PATCH, path: `/${id}`, body: changes },
      "Couldn't save your changes. Please try again.",
      async (response) => {
        const edited: BodyWeightEntry = await response.json();
        setEntries((prev) =>
          prev
            .map((entry) => (entry.id === id ? edited : entry))
            .sort(newestFirst),
        );
      },
    );

  const deleteWeight = (id: number) =>
    send(
      { method: FetchMethods.DELETE, path: `/${id}` },
      "Couldn't delete this weight. Please try again.",
      () => setEntries((prev) => prev.filter((entry) => entry.id !== id)),
    );

  return { entries, loading, loadFailed, addWeight, editWeight, deleteWeight };
}
