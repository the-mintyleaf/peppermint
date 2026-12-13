/**
 * The one honorific list every document form suggests for a person. The pickers are
 * comboboxes, so these are suggestions, not a closed set: a value typed in (or saved
 * before this list was narrowed, such as "Miss" or "Dr.") is kept and printed as is.
 *
 * "Late" prefixes a deceased person (several WODA templates branch on it). It is
 * offered only for relatives, parents and sponsors, never for the person a document
 * is about: an applicant or student is alive.
 *
 * A recommender's academic title (LOR) is a separate list: it is a job title, not a
 * personal honorific (`letterFormSchema.ts`).
 */

/** For the person a document is about: the applicant or student. */
export const LIVING_HONORIFICS = ["Mr.", "Mrs.", "Ms."];

/** For everyone else: parents, grandparents, relatives, sponsors, landowners. */
export const PERSON_HONORIFICS = [...LIVING_HONORIFICS, "Late"];
