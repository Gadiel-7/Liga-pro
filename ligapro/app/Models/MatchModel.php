<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\MatchEvent;

class MatchModel extends Model
{
    use HasFactory;

    protected $table = 'matches';

    protected $fillable = [
        'team_a_id',
        'team_b_id',
        'score_a',
        'score_b',
        'status',
        'round',
        'has_shootouts',
        'shootout_score_a',
        'shootout_score_b',
        'shootout_winner_id',
        'date',
        'location',
        'league_id',
    ];

    protected $casts = [
        'score_a' => 'integer',
        'score_b' => 'integer',
        'round' => 'integer',
        'has_shootouts' => 'boolean',
        'shootout_score_a' => 'integer',
        'shootout_score_b' => 'integer',
        'shootout_winner_id' => 'integer',
    ];

    public function teamA()
    {
        return $this->belongsTo(Team::class, 'team_a_id');
    }

    public function teamB()
    {
        return $this->belongsTo(Team::class, 'team_b_id');
    }

    public function shootoutWinner()
    {
        return $this->belongsTo(Team::class, 'shootout_winner_id');
    }

    public function events()
    {
        return $this->hasMany(MatchEvent::class, 'match_id');
    }

    public function league()
    {
        return $this->belongsTo(League::class, 'league_id');
    }
}