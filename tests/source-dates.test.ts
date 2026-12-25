import { describe, expect, it } from "vitest";

import { readDates } from "#/features/fact-check/source-dates";

function read(text: string) {
  return readDates(text).map(({ year, months, role }) => [year, months, role]);
}

describe("readDates", () => {
  it.each([
    ["April 2021", 4],
    ["Apr. 2021", 4],
    ["Sept 2021", 9],
    ["abril de 2021", 4],
    ["septiembre 2021", 9],
    ["février 2021", 2],
    ["FÉVRIER 2021", 2],
    ["août 2021", 8],
    ["März 2021", 3],
    ["Mrz 2021", 3],
    ["Okt. 2021", 10],
    ["Jan '21", 1],
    ["April 3, 2021", 4],
    ["04/2021", 4],
    ["04.2021", 4],
    ["2021-04", 4],
  ])("reads the month and year of %s", (text, month) => {
    expect(read(text)).toEqual([[2021, [month], undefined]]);
  });

  it("keeps both months when a date can be read two ways", () => {
    expect(read("04/03/2020")).toEqual([[2020, [3, 4], undefined]]);
    expect(read("25/03/2020")).toEqual([[2020, [3], undefined]]);
  });

  it.each([
    "2018 – 2021",
    "2018-2021",
    "2018 to 2021",
    "2018 bis 2021",
    "2018 à 2021",
    "2018 a 2021",
    "2018–21",
  ])("tells the start from the end in %s", (text) => {
    expect(read(text)).toEqual([
      [2018, [], "start"],
      [2021, [], "end"],
    ]);
  });

  it("gives the first month of a range the year of the second", () => {
    expect(read("Jan - Mar 2021")).toEqual([
      [2021, [1], "start"],
      [2021, [3], "end"],
    ]);
  });

  it("reads ranges written without spaces", () => {
    expect(read("03.2015-06.2020")).toEqual([
      [2015, [3], "start"],
      [2020, [6], "end"],
    ]);
  });

  it.each([
    "2021 - Present",
    "2021 – actualidad",
    "2021 – aujourd’hui",
    "2021 – heute",
    "Since 2021",
    "seit 2021",
  ])("reads %s as a start", (text) => {
    expect(read(text)).toEqual([[2021, [], "start"]]);
  });

  it.each(["2,021 orders", "120215", "$2,021.50"])(
    "finds no date in %s",
    (text) => {
      expect(readDates(text)).toEqual([]);
    },
  );
});
