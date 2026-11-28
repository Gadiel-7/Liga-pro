<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('user_follows', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('followable_type', 30); // 'league' | 'team' | 'player'
            $table->unsignedBigInteger('followable_id');
            $table->timestamps();

            $table->unique(['user_id', 'followable_type', 'followable_id'], 'user_follows_unique');
            $table->index(['user_id', 'followable_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_follows');
    }
};
