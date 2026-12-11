function NutrifyMark({ size = 34 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect
        x="1.5"
        y="1.5"
        width="33"
        height="33"
        rx="10"
        fill="#3038E8"
        stroke="#17123A"
        strokeWidth="2.5"
      />
      <circle
        cx="18"
        cy="18"
        r="11"
        fill="#FFE1EA"
        stroke="#17123A"
        strokeWidth="2"
      />
      <circle cx="14.5" cy="14.5" r="3" fill="#0F9D62" stroke="#17123A" strokeWidth="1.5" />
      <circle cx="22" cy="15" r="2.8" fill="#FFB703" stroke="#17123A" strokeWidth="1.5" />
      <circle cx="18" cy="22" r="3" fill="#FF4A2E" stroke="#17123A" strokeWidth="1.5" />
    </svg>
  );
}

export default NutrifyMark;
