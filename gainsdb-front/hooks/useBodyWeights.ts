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

const url = `${process.env.NEXT_PUBLIC_BACKEND}/${Endpoints.BodyWeight}`;

const newestFirst = (a: BodyWeightEntry, b: BodyWeightEntry) =>
  b.loggedAt.localeCompare(a.loggedAt) || b.id - a.id;

/** Loads the user's weight entries, newest first, and adds new ones. */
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

  /** Saves an entry. Returns an error message, or null when it worked. */
  const addWeight = async (
    weightLbs: number,
    loggedAt: string,
  ): Promise<string | null> => {
    const failed = "Couldn't save your weight. Please try again.";

    try {
      const response = await fetch(url, {
        method: FetchMethods.POST,
        headers: { ...ContentTypeAppJson, Authorization: `Bearer ${token}` },
        body: JSON.stringify({ weightLbs, loggedAt }),
      });

      if (!response.ok) {
        redirectIfExpired(response.status);
        // Only a 400 carries a message meant for the user
        if (response.status !== HttpResponseCodes.BadRequest) return failed;
        return (await response.json()).error ?? failed;
      }

      const entry: BodyWeightEntry = await response.json();
      setEntries((prev) => [...prev, entry].sort(newestFirst));
      return null;
    } catch (err) {
      console.error("Error saving weight:", err);
      return failed;
    }
  };

  return { entries, loading, loadFailed, addWeight };
}
