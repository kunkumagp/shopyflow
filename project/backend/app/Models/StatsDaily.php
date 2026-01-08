<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StatsDaily extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'date',
        'total_leads',
        'total_sales',
        'conversions',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'date' => 'date',
            'total_leads' => 'integer',
            'total_sales' => 'decimal:2',
            'conversions' => 'integer',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    /**
     * Scope a query to only include stats for a specific date.
     */
    public function scopeForDate($query, $date)
    {
        return $query->where('date', $date);
    }

    /**
     * Scope a query to get stats within a date range.
     */
    public function scopeDateRange($query, $startDate, $endDate)
    {
        return $query->whereBetween('date', [$startDate, $endDate]);
    }

    /**
     * Calculate conversion rate
     */
    public function getConversionRateAttribute()
    {
        if ($this->total_leads == 0) {
            return 0;
        }
        return round(($this->conversions / $this->total_leads) * 100, 2);
    }

    /**
     * Calculate average sale value
     */
    public function getAverageSaleAttribute()
    {
        if ($this->conversions == 0) {
            return 0;
        }
        return round($this->total_sales / $this->conversions, 2);
    }
}
