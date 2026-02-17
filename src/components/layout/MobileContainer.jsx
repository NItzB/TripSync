import React from 'react';
import clsx from 'clsx';

const MobileContainer = ({ children, className }) => {
    return (
        <div className="min-h-screen bg-earth-100 flex justify-center">
            <div className={clsx("w-full max-w-[450px] bg-earth-50 min-h-screen shadow-2xl relative flex flex-col", className)}>
                {children}
            </div>
        </div>
    );
};

export default MobileContainer;
