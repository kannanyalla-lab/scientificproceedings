import type { BoardGroup } from "@/db/schema";

/**
 * The editors from an issue's masthead. The printed masthead also lists the
 * production team (Publishing Operations, Design & Layout), which the website
 * shows on its own page, /policies/publishing-operations.
 */
export function editorsOnly(board: BoardGroup[]) {
  return board.filter((g) => !/publishing operations|design/i.test(g.role));
}
