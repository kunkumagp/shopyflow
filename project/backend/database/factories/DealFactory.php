<?php

namespace Database\Factories;

use App\Models\Deal;
use App\Models\Lead;
use Illuminate\Database\Eloquent\Factories\Factory;

class DealFactory extends Factory
{
    protected $model = Deal::class;

    public function definition(): array
    {
        return [
            'lead_id' => Lead::factory(),
            'value' => $this->faker->randomFloat(2, 50, 1000),
            'stage' => $this->faker->randomElement(['new', 'proposal', 'negotiation']),
            'hubspot_deal_id' => $this->faker->optional()->numerify('######'),
            'closed_at' => $this->faker->optional()->dateTimeBetween('now', '+30 days'),
        ];
    }

    public function won(): static
    {
        return $this->state(fn (array $attributes) => [
            'stage' => 'won',
            'closed_at' => now(),
        ]);
    }

    public function lost(): static
    {
        return $this->state(fn (array $attributes) => [
            'stage' => 'lost',
            'closed_at' => now(),
        ]);
    }
}
