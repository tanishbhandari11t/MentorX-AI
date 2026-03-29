import React from 'react';

export const LumaSpin = () => {
  return (
    <div className="relative w-[65px] aspect-square mx-auto">
      <span className="absolute rounded-[50px] animate-luma-loader shadow-[inset_0_0_0_3px] shadow-gray-800 dark:shadow-gray-100" />
      <span className="absolute rounded-[50px] animate-luma-loader animation-delay-luma shadow-[inset_0_0_0_3px] shadow-gray-800 dark:shadow-gray-100" />
      <style>{`
        @keyframes luma-loaderAnim {
          0% { inset: 0 35px 35px 0; }
          12.5% { inset: 0 35px 0 0; }
          25% { inset: 35px 35px 0 0; }
          37.5% { inset: 35px 0 0 0; }
          50% { inset: 35px 0 0 35px; }
          62.5% { inset: 0 0 0 35px; }
          75% { inset: 0 0 35px 35px; }
          87.5% { inset: 0 0 35px 0; }
          100% { inset: 0 35px 35px 0; }
        }
        .animate-luma-loader {
          animation: luma-loaderAnim 2.5s infinite;
        }
        .animation-delay-luma {
          animation-delay: -1.25s;
        }
      `}</style>
    </div>
  );
};

export default LumaSpin;
