import { ImageResponse } from "next/og";

// Favicon: Rahad's hero photo on the site's dark background.
export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#080a08",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://rahad-one-lac.vercel.app/image/rahad.png"
          alt=""
          width={512}
          height={512}
          style={{ objectFit: "cover", objectPosition: "top" }}
        />
      </div>
    ),
    { ...size },
  );
}
