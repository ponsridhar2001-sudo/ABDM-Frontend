// components/Loader.jsx
import React from 'react';
import "../loader.css"
const Loader: React.FC = () => {
    return (
        <div className='loader__wrapper'>
            <div className='loader'></div>
        </div>
    );
};
 
export default Loader;