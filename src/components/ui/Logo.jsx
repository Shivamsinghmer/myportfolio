import React from 'react';
import Image from 'next/image';

const Logo = ({ className = 'w-14 h-14' }) => {
    return (
        <Image
            className={className}
            src="/logo.webp"
            alt="Shivam Singh Mer Logo"
            width={56}
            height={55}
            unoptimized
            loading="eager"
        />
    );
};

export default Logo;
