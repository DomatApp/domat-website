import React from "react";
import { parseMath, type MathNode } from "@/lib/school/math";

/** Tekst, w którym `3/4` widać jako ułamek z kreską, a `2^5` jako potęgę, tak jak w aplikacji. */
export function MathText({ children }: { children: string }) {
  return (
    <span className="whitespace-pre-line">
      {parseMath(children).map((segment, index) =>
        segment.math ? (
          <span key={index} role="math" aria-label={segment.source} className="inline-block whitespace-nowrap">
            <Node node={segment.math} />
          </span>
        ) : (
          <React.Fragment key={index}>{segment.source}</React.Fragment>
        ),
      )}
    </span>
  );
}

function Node({ node }: { node: MathNode }): React.ReactNode {
  switch (node.kind) {
    case "chars":
      return node.text;
    case "row":
      return node.children.map((child, index) => <Node key={index} node={child} />);
    case "group":
      return (
        <>
          (<Node node={node.content} />)
        </>
      );
    case "power":
      return (
        <>
          <Node node={node.base} />
          <sup className="text-[0.7em] leading-none">
            <Node node={node.exponent} />
          </sup>
        </>
      );
    case "fraction":
      return (
        <span className="mx-0.5 inline-flex flex-col items-center align-middle text-[0.85em] leading-tight">
          <span className="px-1">
            <Node node={node.numerator} />
          </span>
          <span className="w-full border-t-2 border-current px-1 text-center">
            <Node node={node.denominator} />
          </span>
        </span>
      );
  }
}
