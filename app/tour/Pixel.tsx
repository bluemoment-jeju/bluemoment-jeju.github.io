const art = {
  house: <>
    <path fill="#532e21" d="M14 2h5v4h1v2h2v2h2v4h-2v7H2v-7H0v-4h2V8h2V6h2V4h2V2h6z"/>
    <path fill="#ee8752" d="M15 3h3v5h-3z"/>
    <path fill="#ffe599" d="M4 11h16v9H4z"/>
    <path fill="#ce824a" d="M4 12h16v2H4zM4 18h16v2H4z"/>
    <path fill="#673f32" d="M9 13h6v8H9zM5 14h3v3H5zM16 14h3v3h-3z"/>
    <path fill="#85d7ff" d="M5 14h2v2H5zM16 14h2v2h-2z"/>
    <path fill="#c2703c" d="M10 14h4v6h-4z"/>
    <path fill="#fff3ae" d="M10 16h1v1h-1z"/>
    <path fill="#203f68" d="M2 10h20v3H2z"/>
    <path fill="#267eca" d="M2 10h2V9h2V7h2V5h2V4h4v1h2v2h2v2h2v1h2v2H2z"/>
    <path fill="#78e2ff" d="M3 10h2V8h2V6h2V4h5v1h-4v2H8v2H6v2H3zm10-3h2v2h2v1h-3V9h-1z"/>
    <path fill="#fff3c4" d="M11 7h2v2h-2z"/>
    <path fill="#593725" d="M0 18h1v-2h4v2h2v3h10v-3h2v-2h4v2h1v4H0z"/>
    <path fill="#5c9734" d="M1 18h1v-1h2v2h2v2H1zm17 1h2v-2h2v1h1v3h-5z"/>
    <path fill="#bce55c" d="M1 18h1v-1h2v2H1zm19-1h2v2h-2z"/>
  </>,
  sound: <path d="M2 9h4V7h2V5h2V3h3v18h-3v-2H8v-2H6v-2H2zm13 0h2v2h1v2h-1v2h-2zm2-4h2v2h2v2h1v6h-1v2h-2v2h-2v-2h1v-2h2V9h-2V7h-1z"/>,
  muted: <path d="M1 9h5V7h2V5h2V3h3v18h-3v-2H8v-2H6v-2H1zm14-1h2v2h1v1h1v-1h1V8h2v3h-2v2h2v3h-2v-2h-1v-1h-1v1h-1v2h-2v-3h2v-2h-2z"/>,
  help: <path d="M7 3h10v2h2v7h-2v2h-3v2h-4v-4h3v-2h2V7H9v3H5V5h2zm3 15h4v4h-4z"/>,
  calendar: <>
    <path d="M2 5h4V2h3v3h6V2h3v3h4v16H2z"/>
    <path fill="#ff8660" d="M4 7h16v3H4z"/>
    <path fill="#fff6d8" d="M4 11h16v8H4zM6 5h2v3H6zm9 0h2v3h-2z"/>
    <path fill="#6d504b" d="M6 12h3v2H6zm5 0h2v2h-2zm4 0h3v2h-3zm-9 4h3v2H6zm5 0h2v2h-2z"/>
    <path fill="#f7574d" d="M15 16h3v2h-3z"/>
  </>,
  map: <>
    <path d="M1 5h3V4h3V3h3v1h3v1h3V4h3V3h4v16h-3v1h-3v1h-3v-1h-3v-1H8v1H5v1H1z"/>
    <path fill="#ffe495" d="M3 7h3V6h2v11H6v1H3zm7-1h2v1h3v11h-2v-1h-3zm7 1h2V6h2v11h-2v1h-2z"/>
    <path fill="#77af54" d="M3 7h3V6h2v4H6v2H3zm7 6h3v2h2v3h-2v-1h-3zm7-6h2V6h2v3h-2v1h-2z"/>
    <path fill="#429dde" d="M3 14h3v-2h2v2H7v2H3zm14-1h2v2h2v2h-2v1h-2z"/>
    <path fill="#ce4b31" d="M10 5h2V4h4v1h2v4h-2v2h-1v2h-2v-2h-1V9h-2z"/>
    <path fill="#fffad7" d="M13 6h2v2h-2z"/>
  </>,
  star: <>
    <path fill="#713609" d="M11 1h2v3h1v2h1v2h2v1h2v1h3v3h-3v1h-2v1h-2v2h-1v2h-1v3h-2v-3h-1v-2H9v-2H7v-1H5v-1H2v-3h3V9h2V8h2V6h1V4h1z"/>
    <path fill="#ffad16" d="M11 4h2v3h1v2h2v1h2v1h3v1h-3v1h-2v1h-2v2h-1v3h-2v-3h-1v-2H8v-1H6v-1H3v-1h3v-1h2V9h2V7h1z"/>
    <path fill="#ffec45" d="M11 4h2v3h1v2h2v1h2v1h-2v1h-2v1h-1v3h-2v-2h-1v-1H8v-1H6v-2h2V9h2V7h1z"/>
    <path fill="#fffef0" d="M11 6h1v3h1v1h2v1h-3v2h-1v-2H8v-1h2V9h1zM19 2h1v2h2v1h-2v2h-1V5h-2V4h2zM4 16h1v2h2v1H5v2H4v-2H2v-1h2z"/>
  </>,
  close: <path d="M4 4h3v2h2v2h2v2h2V8h2V6h2V4h3v3h-2v2h-2v2h-2v2h2v2h2v2h2v3h-3v-2h-2v-2h-2v-2h-2v2H9v2H7v2H4v-3h2v-2h2v-2h2v-2H8V9H6V7H4z"/>,
  left: <path d="M10 4h3v3h-2v2H9v1h12v4H9v1h2v2h2v3h-3v-2H8v-2H6v-2H4v-1H3v-2h1v-1h2V8h2V6h2z"/>,
};

export function Pixel({ name }: { name: keyof typeof art }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" shapeRendering="crispEdges">
      {art[name]}
    </svg>
  );
}
