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
            'stage' => $this->faker->randomElement(['open', 'negotiation']),
            'status' => 'open',
            'hubspot_deal_id' => $this->faker->optional()->numerify('######'),
            'close_date' => $this->faker->optional()->dateTimeBetween('now', '+30 days'),
        ];
    }

    public function won(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'won',
            'stage' => 'negotiation',
            'close_date' => now(),
        ]);
    }

    public function lost(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'lost',
            'close_date' => now(),
        ]);
    }
}
