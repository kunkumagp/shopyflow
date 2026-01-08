<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Deal extends Model
{
    use HasFactory, SoftDeletes;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'lead_id',
        'hubspot_deal_id',
        'stage',
        'value',
        'closed_at',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'value' => 'decimal:2',
            'closed_at' => 'datetime',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
            'deleted_at' => 'datetime',
        ];
    }

    /**
     * Get the lead that owns the deal.
     */
    public function lead()
    {
        return $this->belongsTo(Lead::class);
    }

    /**
     * Get all payments for the deal.
     */
    public function payments()
    {
        return $this->hasMany(Payment::class);
    }

    /**
     * Get all activity logs for the deal.
     */
    public function activityLogs()
    {
        return $this->morphMany(ActivityLog::class, 'model');
    }

    /**
     * Scope a query to only include deals with a specific stage.
     */
    public function scopeStage($query, $stage)
    {
        return $query->where('stage', $stage);
    }

    /**
     * Check if deal is won
     */
    public function isWon(): bool
    {
        return $this->stage === 'won';
    }

    /**
     * Check if deal is lost
     */
    public function isLost(): bool
    {
        return $this->stage === 'lost';
    }

    /**
     * Get the total paid amount for this deal
     */
    public function totalPaid()
    {
        return $this->payments()->where('status', 'paid')->sum('amount');
    }
}
