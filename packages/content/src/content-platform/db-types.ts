import type { Database } from "../generated/database.types";

export type ContentRootRow = Database["public"]["Tables"]["content_roots"]["Row"];
export type ContentRootInsert = Database["public"]["Tables"]["content_roots"]["Insert"];
export type ContentRootUpdate = Database["public"]["Tables"]["content_roots"]["Update"];

export type ContentVersionRow = Database["public"]["Tables"]["content_versions"]["Row"];
export type ContentVersionInsert = Database["public"]["Tables"]["content_versions"]["Insert"];
export type ContentVersionUpdate = Database["public"]["Tables"]["content_versions"]["Update"];
