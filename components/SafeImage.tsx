"use client";

import Image, { ImageProps } from "next/image";
import { useState } from "react";

const placeholder = "/placeholder.svg";

export default function SafeImage({ src, onError, ...props }: ImageProps) {
  const [failed, setFailed] = useState(false);
  return (
    <Image
      {...props}
      src={failed ? placeholder : src}
      onError={(event) => {
        setFailed(true);
        onError?.(event);
      }}
    />
  );
}
