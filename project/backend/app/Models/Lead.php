<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Lead extends Model
{
    use HasFactory, SoftDeletes;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'email',
        'phone',
        'source',
        'status',
        'hubspot_contact_id',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
            'deleted_at' => 'datetime',
        ];
    }

    /**
     * Get the deal associated with the lead.
     */
    public function deal()
    {
        return $this->hasOne(Deal::class);
    }

    /**
     * Get all email logs for the lead.
     */
    public function emailLogs()
    {
        return $this->hasMany(EmailLog::class);
    }

    /**
     * Get all activity logs for the lead.
     */
    public function activityLogs()
    {
        return $this->morphMany(ActivityLog::class, 'model');
    }

    /**
     * Scope a query to only include leads with a specific status.
     */
    public function scopeStatus($query, $status)
    {
        return $query->where('status', $status);
    }

    /**
     * Check if lead is converted
     */
    public function isConverted(): bool
    {
        return $this->status === 'converted';
    }

    /**
     * Check if lead is lost
     */
    public function isLost(): bool
    {
        return $this->status === 'lost';
    }
}
