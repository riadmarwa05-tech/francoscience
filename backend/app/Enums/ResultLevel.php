<?php

namespace App\Enums;

enum ResultLevel: string
{
    case Level1 = 'level_1';
    case Level2 = 'level_2';
    case Level3 = 'level_3';

    /**
     * Map a percentage score onto the V1 placement level.
     * level_1 < 50%, level_2 [50-79%], level_3 >= 80%.
     */
    public static function fromPercent(float $percent): self
    {
        return match (true) {
            $percent >= 80 => self::Level3,
            $percent >= 50 => self::Level2,
            default => self::Level1,
        };
    }
}
