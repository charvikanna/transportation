// The message shown when no real bus works well on the day of the flight.
import type { Results } from "./ranking";
import type { SearchInput } from "./search";

export function getMessage(
  input: SearchInput,
  results: Results,
  scheduleMissing: boolean,
): { title: string; text: string } | null {
  const leaving = input.direction === "to-airport";

  if (input.filter === "ourbus") {
    return {
      title: "We don't have real OurBus times yet",
      text: "Any OurBus trips here are made up. Search for OurBus to see their real schedule.",
    };
  }
  if (input.airport === "ITH") {
    return {
      title: "No bus in our data serves Ithaca airport",
      text: "It is a short trip to or from campus, so plan on a ride instead.",
    };
  }
  if (results.main.length > 0) {
    if (results.main.some((trip) => trip.label !== "Risky")) return null;
    return {
      title: "Only risky buses that day",
      text: leaving
        ? "They cut into your time for bags and security. Leaving the day before is safer."
        : "You would have to get off the plane very quickly. The next day is safer.",
    };
  }
  if (scheduleMissing) {
    return {
      title: "We don't have bus times for this date",
      text: "That doesn't mean there is no bus. Check with the bus company.",
    };
  }
  const hasOther = results.otherDay.length > 0;
  if (leaving) {
    return {
      title: "No bus we know of gets you there in time that day",
      text: hasOther
        ? "Leave the day before instead. Here are your options."
        : "Plan to leave the day before. We found no bus then either, so look at a ride.",
    };
  }
  return {
    title: "No bus we know of leaves after you land that day",
    text: hasOther
      ? "Plan to stay the night. Here are the buses the next day."
      : "We found no bus the next day either, so look at a ride.",
  };
}
