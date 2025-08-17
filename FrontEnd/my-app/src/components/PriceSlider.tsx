import React from "react";
import RangeSlider from "react-range-slider-input";
import "react-range-slider-input/dist/style.css";

interface PriceSliderProps {
    priceRange: [number, number];
    setPriceRange: React.Dispatch<React.SetStateAction<[number, number]>>;
}

export default function PriceSlider({ priceRange, setPriceRange }: PriceSliderProps) {
    const handleChange = (value: number[]) => {
        setPriceRange([value[0], value[1]]);
    };

    return (
        <div className="text-center pb-2.5">
            <label className={"text-gray-800 dark:text-gray-200 pr-2"}>Cena: {priceRange[0]} zł - {priceRange[1]} zł</label>
            <RangeSlider
                min={0}
                max={20000}
                step={100}
                defaultValue={[priceRange[0], priceRange[1]]}
                onInput={handleChange}
            />
        </div>
    );
}
