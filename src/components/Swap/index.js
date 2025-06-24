import React from 'react';

const Swap = () => {
  return (
    <div className='flex flex-grow justify-center items-center'>
      <iframe
        src="https://liqd.ag/widget?logoText=HypeTools&feeRecipient=0x64a0Bf274c7e629C7D4434e3ae38a0d067719aD9&feeBps=50"
        width="480"
        height="600"
        frameborder="0"
        style={{ border: 'none', borderRadius: '12px' }}
        title="LiquidSwap Widget"
      >
      </iframe>
    </div>
  );
};

export default Swap; 