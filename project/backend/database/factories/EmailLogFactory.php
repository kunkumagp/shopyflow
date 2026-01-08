<?php

namespace Database\Factories;

use App\Models\EmailLog;
use App\Models\Lead;
use Illuminate\Database\Eloquent\Factories\Factory;

class EmailLogFactory extends Factory
{
    protected $model = EmailLog::class;

    public function definition(): array
    {
        return [
            'lead_id' => Lead::factory(),
            'type' => $this->faker->randomElement(['welcome', 'nurture_1', 'nurture_2', 'thank_you', 're_engagement', 'abandoned_checkout']),
            'opened' => $this->faker->boolean(60),
            'sent_at' => $this->faker->dateTimeBetween('-30 days', 'now'),
        ];
    }

    public function opened(): static
    {
        return $this->state(fn (array $attributes) => [
            'opened' => true,
        ]);
    }

    public function unopened(): static
    {
        return $this->state(fn (array $attributes) => [
            'opened' => false,
        ]);
    }
}
