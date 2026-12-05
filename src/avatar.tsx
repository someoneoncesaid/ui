"use client";

import { DemoFrame } from "./demo-frame";
import { Avatar, AvatarFallback, AvatarImage } from "@ui-sdk/react/avatar";

const person = {
  name: "shadcn",
  src: "https://github.com/shadcn.png",
};

function Example() {
  return (
    <div data-slot="row">
      <Avatar>
        <AvatarImage
          src={person.src}
          alt={person.name}
          ref={(image) => {
            if (image && !image.complete) image.dataset.loading = "";
          }}
          onLoad={(event) => {
            const image = event.currentTarget;
            if (!("loading" in image.dataset)) return;
            delete image.dataset.loading;
            if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
            image.animate(
              [
                { opacity: 0, filter: "blur(4px)" },
                { opacity: 1, filter: "blur(0px)" },
              ],
              { duration: 240, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
            );
          }}
        />
        <AvatarFallback>
          <span aria-hidden="true">CN</span>
          <span data-slot="visually-hidden">shadcn</span>
        </AvatarFallback>
      </Avatar>
      {(["sm", "md", "lg", "xl"] as const).map((size) => (
        <Avatar key={size} data-size={size}>
          <AvatarFallback>
            <span aria-hidden="true">HG</span>
            <span data-slot="visually-hidden">Hollis Grant, {size}</span>
          </AvatarFallback>
        </Avatar>
      ))}
    </div>
  );
}

export { Example };

export default function Demo() {
  return (
    <DemoFrame name="avatar">
      <Example />
    </DemoFrame>
  );
}
