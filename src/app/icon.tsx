import { ImageResponse } from "next/og";

// Favicon: Rahad's hero photo zoomed on his face, rounded (circle)
// on dark background, so the face is clear even at tiny sizes.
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
          position: "relative",
          background: "#080a08",
          borderRadius: "50%",
          overflow: "hidden",
        }}
      >
        <img
          src="https://rahad-one-lac.vercel.app/image/rahad.png"
          alt=""
          width={1135}
          height={946}
          style={{
            position: "absolute",
            left: -288,
            top: -17,
          }}
        />
      </div>
    ),
    { ...size },
  );
}
