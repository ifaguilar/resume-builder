import { expect, it } from "vitest";

import { pickedFile } from "#/features/ai-import/picked-file";

const DOCX_TYPE =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

function fileNamed(name: string, type = ""): File {
  return new File(["Ana Torres"], name, { type });
}

it.each([
  ["a .docx", fileNamed("cv.docx", DOCX_TYPE)],
  ["a .doc", fileNamed("cv.doc", "application/msword")],
  ["capital letters and no type", fileNamed("CV.DOCX")],
  ["a type and no ending", fileNamed("cv", DOCX_TYPE)],
])("knows a Word file by %s", (_name, file) => {
  expect(pickedFile([file])).toEqual({ problem: "word" });
});

it.each(["cv.pdf", "CV.PDF", "my.docx.pdf", "cv", "photo.png"])(
  "lets %s through to be opened",
  (name) => {
    const file = fileNamed(name);
    expect(pickedFile([file])).toEqual({ file });
  },
);

it("asks for one file when there are several", () => {
  expect(pickedFile([fileNamed("a.pdf"), fileNamed("b.docx")])).toEqual({
    problem: "severalFiles",
  });
});

it("does nothing without a file", () => {
  expect(pickedFile([])).toBeUndefined();
  expect(pickedFile(null)).toBeUndefined();
});
