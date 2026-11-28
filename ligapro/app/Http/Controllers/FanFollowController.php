<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class FanFollowController extends Controller
{
    private const ALLOWED_TYPES = ['league', 'team', 'player'];

    public function index(Request $request)
    {
        $userId = $request->user()->id;

        $follows = DB::table('user_follows')
            ->where('user_id', $userId)
            ->orderByDesc('created_at')
            ->get();

        $leagueIds = $follows->where('followable_type', 'league')->pluck('followable_id')->all();
        $teamIds = $follows->where('followable_type', 'team')->pluck('followable_id')->all();
        $playerIds = $follows->where('followable_type', 'player')->pluck('followable_id')->all();

        $leagues = !empty($leagueIds)
            ? DB::table('leagues')->whereIn('id', $leagueIds)->get()
            : collect();

        $teams = !empty($teamIds)
            ? DB::table('teams')->whereIn('id', $teamIds)->get()
            : collect();

        $players = !empty($playerIds)
            ? DB::table('players')->whereIn('id', $playerIds)->get()
            : collect();

        return response()->json([
            'leagues' => $leagues->values(),
            'teams' => $teams->values(),
            'players' => $players->values(),
            'ids' => [
                'leagues' => array_map('intval', $leagueIds),
                'teams' => array_map('intval', $teamIds),
                'players' => array_map('intval', $playerIds),
            ],
        ]);
    }

    public function toggle(Request $request)
    {
        $validated = $request->validate([
            'type' => ['required', 'string', 'in:league,team,player'],
            'id' => ['required', 'integer', 'min:1'],
        ]);

        $userId = $request->user()->id;
        $type = $validated['type'];
        $targetId = (int) $validated['id'];

        $tableMap = [
            'league' => 'leagues',
            'team' => 'teams',
            'player' => 'players',
        ];

        $existsTarget = DB::table($tableMap[$type])->where('id', $targetId)->exists();
        if (!$existsTarget) {
            return response()->json([
                'message' => 'El elemento seleccionado no existe.',
            ], 404);
        }

        $existing = DB::table('user_follows')
            ->where('user_id', $userId)
            ->where('followable_type', $type)
            ->where('followable_id', $targetId)
            ->first();

        if ($existing) {
            DB::table('user_follows')
                ->where('id', $existing->id)
                ->delete();

            return response()->json([
                'followed' => false,
                'type' => $type,
                'id' => $targetId,
            ]);
        }

        DB::table('user_follows')->insert([
            'user_id' => $userId,
            'followable_type' => $type,
            'followable_id' => $targetId,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json([
            'followed' => true,
            'type' => $type,
            'id' => $targetId,
        ], 201);
    }
}
