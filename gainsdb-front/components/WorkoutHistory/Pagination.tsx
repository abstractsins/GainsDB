import React from "react";

import styles from "./Pagination.module.css";

interface PaginationProps {
  page: number;
  totalPages: number;
  setPage: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({ page, totalPages, setPage }) => {
  if (totalPages <= 1) return null;

  return (
    <div className={styles.pagination}>
      <button
        disabled={page === 1}
        onClick={() => setPage(page - 1)}
        className={styles.pageButton}
      >
        Previous
      </button>
      <span className={styles.pageReadout}>Page {page} of {totalPages}</span>
      <button
        disabled={page === totalPages}
        onClick={() => setPage(page + 1)}
        className={styles.pageButton}
      >
        Next
      </button>
    </div>
  );
};

export default Pagination;
