"use client";

import { useState } from "react";
import React from "react";

export default function ClientImage(props: React.ImgHTMLAttributes<HTMLImageElement> & { fallback?: string }) {
  const { src, fallback, ...rest } = props;
  const [currentSrc, setCurrentSrc] = useState<string | undefined>(typeof src === 'string' ? src : undefined);

  return (
    <img
      {...rest}
      src={currentSrc}
      onError={(e) => {
        if (fallback) setCurrentSrc(fallback);
        // forward any provided onError from rest (if needed) - but avoid calling rest.onError because it may be undefined
      }}
    />
  );
}
