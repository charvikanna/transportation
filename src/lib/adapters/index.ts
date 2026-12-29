import type { TripAdapter } from "../types";
import { flixbusAdapter } from "./flixbus";
import { ourbusAdapter } from "./ourbus";
import { rideshareAdapter } from "./rideshare";

// To add a bus company, write an adapter and add it to this list.
export const adapters: TripAdapter[] = [flixbusAdapter, ourbusAdapter, rideshareAdapter];
