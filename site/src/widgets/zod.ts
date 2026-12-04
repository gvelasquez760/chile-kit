import { communeCodeSchema, phoneSchema, rutSchema } from "chile-kit/zod";
import type { z } from "zod";
import { inputWidget, show } from "./ui";

const SCHEMAS: [string, z.ZodType][] = [
  ["rutSchema", rutSchema],
  ["phoneSchema", phoneSchema],
  ["communeCodeSchema", communeCodeSchema],
];

export default function zodWidget(root: HTMLElement): void {
  inputWidget(
    root,
    { label: "Type a RUT, a mobile or a commune", value: "12.345.678-5" },
    (value, output) => {
      show(
        output,
        SCHEMAS.map(([name, schema]) => {
          const result = schema.safeParse(value);
          return result.success
            ? `✓ ${name.padEnd(17)} → ${JSON.stringify(result.data)}`
            : `✗ ${name.padEnd(17)} → ${result.error.issues[0]?.message}`;
        }),
      );
    },
  );
}
