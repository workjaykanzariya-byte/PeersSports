<?php

namespace Database\Seeders;

use App\Models\Academy;
use App\Models\Auction;
use App\Models\AuctionPlayer;
use App\Models\AuctionTeam;
use App\Models\Certificate;
use App\Models\CrewProfile;
use App\Models\Faq;
use App\Models\FixtureMatch;
use App\Models\Organisation;
use App\Models\PlaySession;
use App\Models\Tournament;
use App\Models\User;
use App\Models\Venue;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::firstOrCreate(
            ['email' => 'organizer@peerssports.com'],
            ['name' => 'Aarav Mehta', 'password' => Hash::make('password123')]
        );

        $owner1 = User::firstOrCreate(
            ['email' => 'owner1@peerssports.com'],
            ['name' => 'Rohan Kapoor', 'password' => Hash::make('password123')]
        );

        $owner2 = User::firstOrCreate(
            ['email' => 'owner2@peerssports.com'],
            ['name' => 'Vikram Nair', 'password' => Hash::make('password123')]
        );

        $orgs = [
            Organisation::create([
                'owner_id' => $admin->id,
                'name' => 'Skyline Shuttle Club',
                'slug' => 'skyline-shuttle-club',
                'sport_focus' => 'Badminton',
                'city' => 'Bengaluru',
                'description' => 'Premier indoor badminton club hosting state-level open circuits and weekend ladders.',
                'members_count' => 1420,
            ]),
            Organisation::create([
                'owner_id' => $admin->id,
                'name' => 'Western Turf League',
                'slug' => 'western-turf-league',
                'sport_focus' => 'Cricket & Football',
                'city' => 'Mumbai',
                'description' => 'Floodlit box cricket, 7-a-side football, and franchise auction leagues across Mumbai.',
                'members_count' => 2850,
            ]),
            Organisation::create([
                'owner_id' => $admin->id,
                'name' => 'Capital Racquet Academy',
                'slug' => 'capital-racquet-academy',
                'sport_focus' => 'Tennis & Pickleball',
                'city' => 'New Delhi',
                'description' => 'Junior and open racquet championships, coaching batches, and DUPR-style pickleball nights.',
                'members_count' => 960,
            ]),
            Organisation::create([
                'owner_id' => $admin->id,
                'name' => 'Deccan Arena Collective',
                'slug' => 'deccan-arena-collective',
                'sport_focus' => 'Multi-Sport',
                'city' => 'Hyderabad',
                'description' => 'Corporate and community sports festivals covering table tennis, squash, kabaddi, and carrom.',
                'members_count' => 1180,
            ]),
        ];

        $tournamentDefs = [
            ['Skyline Bengaluru Badminton Open', 'skyline-bengaluru-open', 'badminton', 'knockout', 'live', 'Bengaluru', 'Skyline Indoor Arena, Indiranagar', 0, 2, 0],
            ['Mumbai Floodlit Box Cricket Cup', 'mumbai-floodlit-cricket-cup', 'cricket', 'group_knockout', 'upcoming', 'Mumbai', 'Andheri Sports Turf Complex', 1, 5, 10],
            ['Capital Pickleball Slam', 'capital-pickleball-slam', 'pickleball', 'round_robin', 'upcoming', 'New Delhi', 'DLTA Community Courts', 2, 8, 12],
            ['Deccan Corporate 7s Football', 'deccan-corporate-7s-football', 'football', 'group_knockout', 'live', 'Hyderabad', 'Gachibowli Astro Turf', 3, 0, 2],
            ['Western Hardcourt Tennis Masters', 'western-tennis-masters', 'tennis', 'knockout', 'upcoming', 'Pune', 'Balewadi Tennis Centre', 2, 14, 16],
            ['Metro Table Tennis Classic', 'metro-table-tennis-classic', 'table-tennis', 'knockout', 'recent', 'Chennai', 'Nehru Indoor Hall', 0, -10, -8],
            ['Royal Squash Invitational', 'royal-squash-invitational', 'squash', 'knockout', 'upcoming', 'Jaipur', 'Rambagh Glass Court', 3, 18, 20],
            ['Coastal Pro Kabaddi Challenge', 'coastal-pro-kabaddi-challenge', 'kabaddi', 'round_robin', 'upcoming', 'Kochi', 'Marine Drive Indoor Stadium', 1, 22, 24],
            ['Bengaluru Padel Doubles Night', 'bengaluru-padel-doubles', 'padel', 'round_robin', 'live', 'Bengaluru', 'Koramangala Padel Club', 0, 0, 1],
            ['All-India Carrom Federation Cup', 'all-india-carrom-cup', 'carrom', 'knockout', 'recent', 'Ahmedabad', 'Sabarmati Sports Complex', 3, -15, -13],
            ['Monsoon Premier T20 League', 'monsoon-premier-t20', 'cricket', 'group_knockout', 'upcoming', 'Surat', 'Lalbhai Contractor Ground', 1, 28, 35],
            ['Junior Shuttle Rising Stars', 'junior-shuttle-rising-stars', 'badminton', 'knockout', 'upcoming', 'Chandigarh', 'Sector 42 Indoor Hall', 0, 12, 14],
        ];

        $firstTournament = null;
        foreach ($tournamentDefs as $idx => [$title, $slug, $sport, $format, $status, $city, $venue, $orgIdx, $startOff, $endOff]) {
            $t = Tournament::create([
                'organisation_id' => $orgs[$orgIdx]->id,
                'created_by' => $admin->id,
                'title' => $title,
                'slug' => $slug,
                'sport' => $sport,
                'format' => $format,
                'status' => $status,
                'city' => $city,
                'venue' => $venue,
                'start_date' => now()->addDays($startOff)->toDateString(),
                'end_date' => now()->addDays($endOff)->toDateString(),
                'registration_deadline' => now()->addDays(max(1, $startOff)),
                'description' => "Official {$title} hosted on Peers Sports with live scoring, verified draws, and instant Razorpay registration.",
                'rules' => "Standard {$sport} rules apply. Report 20 minutes prior to scheduled court time.",
            ]);

            $cat = $t->categories()->create([
                'name' => 'Open Category',
                'entry_type' => in_array($sport, ['cricket', 'football', 'kabaddi']) ? 'team' : 'individual',
                'entry_fee' => in_array($sport, ['cricket', 'football', 'kabaddi']) ? 3500 : 750,
                'max_entries' => 32,
            ]);

            $t->categories()->create([
                'name' => 'Doubles / Mixed',
                'entry_type' => 'doubles',
                'entry_fee' => 1200,
                'max_entries' => 16,
            ]);

            if ($idx === 0) {
                $firstTournament = $t;
                FixtureMatch::create([
                    'tournament_id' => $t->id,
                    'category_id' => $cat->id,
                    'round_name' => 'Semi-Final',
                    'match_number' => 1,
                    'court_name' => 'Court 1',
                    'scheduled_at' => now()->addHours(2),
                    'participant_a_name' => 'Karthik Rao',
                    'participant_b_name' => 'Siddharth Jain',
                    'score_a' => '21 - 18',
                    'score_b' => '17 - 15',
                    'status' => 'live',
                ]);
                Certificate::create([
                    'tournament_id' => $t->id,
                    'recipient_name' => 'Ananya Sharma',
                    'achievement' => 'Winner',
                    'verification_code' => 'PS-2026-DEMO01',
                    'issued_at' => now(),
                ]);
            }
        }

        $crew = [
            ['Raghavendra Iyer', 'umpire', ['badminton', 'tennis'], 'Bengaluru', 7, 2500],
            ['Neha Kulkarni', 'scorer', ['cricket', 'kabaddi'], 'Mumbai', 5, 1800],
            ['Farhan Siddiqui', 'commentator', ['cricket', 'football'], 'Delhi', 6, 4000],
            ['Arjun Menon', 'streamer', ['badminton', 'pickleball', 'table-tennis'], 'Hyderabad', 4, 5500],
            ['Priya Nair', 'umpire', ['pickleball', 'padel'], 'Bengaluru', 3, 2000],
            ['Devansh Patel', 'scorer', ['cricket'], 'Ahmedabad', 4, 1500],
            ['Kabir Malhotra', 'commentator', ['football', 'kabaddi'], 'Chandigarh', 8, 4500],
            ['Sneha Joshi', 'streamer', ['cricket', 'football'], 'Pune', 5, 6000],
            ['Manish Verma', 'umpire', ['squash', 'table-tennis'], 'Chennai', 9, 2800],
            ['Ritu Desai', 'scorer', ['badminton', 'tennis'], 'Surat', 3, 1400],
        ];
        foreach ($crew as [$name, $role, $sports, $city, $exp, $rate]) {
            CrewProfile::create([
                'name' => $name,
                'role' => $role,
                'sports' => $sports,
                'city' => $city,
                'experience_years' => $exp,
                'day_rate_inr' => $rate,
                'availability' => 'Weekends & Evenings',
                'contact_phone' => '+91 90000 00000',
                'bio' => "Experienced {$role} available for tournaments and leagues in {$city}.",
                'approved' => true,
            ]);
        }

        $liveAuction = Auction::create([
            'organizer_id' => $admin->id,
            'tournament_id' => $firstTournament?->id,
            'title' => 'Mumbai Monsoon Cricket Auction 2026',
            'slug' => 'mumbai-monsoon-cricket-auction-2026',
            'sport' => 'cricket',
            'status' => 'live',
            'city' => 'Mumbai',
            'venue' => 'Western Turf Convention Hall',
            'starts_at' => now(),
            'team_purse' => 1000000,
            'min_squad_size' => 4,
            'max_squad_size' => 15,
            'bid_timer_seconds' => 25,
            'registration_fee' => 299,
        ]);

        AuctionTeam::create([
            'auction_id' => $liveAuction->id,
            'owner_user_id' => $owner1->id,
            'name' => 'Apex Strikers',
            'short_code' => 'APX',
            'color_hex' => '#1D4ED8',
            'initial_purse' => 1000000,
            'remaining_purse' => 1000000,
            'players_count' => 0,
        ]);
        AuctionTeam::create([
            'auction_id' => $liveAuction->id,
            'owner_user_id' => $owner2->id,
            'name' => 'Crimson Royals',
            'short_code' => 'CRM',
            'color_hex' => '#E11D48',
            'initial_purse' => 1000000,
            'remaining_purse' => 1000000,
            'players_count' => 0,
        ]);
        AuctionTeam::create([
            'auction_id' => $liveAuction->id,
            'name' => 'Metro Titans',
            'short_code' => 'MTR',
            'color_hex' => '#7C3AED',
            'initial_purse' => 1000000,
            'remaining_purse' => 1000000,
            'players_count' => 0,
        ]);

        $p1 = AuctionPlayer::create([
            'auction_id' => $liveAuction->id,
            'name' => 'Vivaan Deshmukh',
            'role' => 'All-Rounder',
            'city' => 'Mumbai',
            'age' => 24,
            'category_set' => 'Marquee',
            'base_price' => 50000,
            'status' => 'live',
            'stats' => ['Matches' => 42, 'Runs' => 1240, 'Wickets' => 38],
        ]);
        $liveAuction->update(['current_player_id' => $p1->id, 'timer_ends_at' => now()->addMinutes(10)]);

        foreach ([
            ['Kabir Kulkarni', 'Opening Batsman', 'Set A', 30000],
            ['Rishabh Tiwari', 'Fast Bowler', 'Set A', 30000],
            ['Yashwant Shinde', 'Wicketkeeper', 'Set B', 20000],
            ['Pranav Sawant', 'Spinner', 'Set B', 20000],
        ] as [$pName, $pRole, $set, $base]) {
            AuctionPlayer::create([
                'auction_id' => $liveAuction->id,
                'name' => $pName,
                'role' => $pRole,
                'city' => 'Mumbai',
                'age' => 22,
                'category_set' => $set,
                'base_price' => $base,
                'status' => 'pending',
            ]);
        }

        Auction::create([
            'organizer_id' => $admin->id,
            'title' => 'Bengaluru Badminton Premier Auction',
            'slug' => 'bengaluru-badminton-premier-auction',
            'sport' => 'badminton',
            'status' => 'upcoming',
            'city' => 'Bengaluru',
            'starts_at' => now()->addDays(9),
            'team_purse' => 500000,
            'min_squad_size' => 6,
            'max_squad_size' => 10,
            'bid_timer_seconds' => 20,
        ]);

        Auction::create([
            'organizer_id' => $admin->id,
            'title' => 'Delhi Corporate Football Draft 2026',
            'slug' => 'delhi-corporate-football-draft-2026',
            'sport' => 'football',
            'status' => 'completed',
            'city' => 'New Delhi',
            'starts_at' => now()->subDays(12),
            'team_purse' => 800000,
            'min_squad_size' => 10,
            'max_squad_size' => 16,
            'bid_timer_seconds' => 20,
        ]);

        $faqs = [
            ['Getting Started', 'How do I create a tournament on Peers Sports?', 'Sign in, click Create Tournament in the top navigation, and follow the 6-step wizard to publish your event page.'],
            ['Payments & Razorpay', 'How do tournament entry fee payments work?', 'All paid registrations and venue bookings use Razorpay Checkout. Funds settle directly with cryptographic verification.'],
            ['Payments & Razorpay', 'Are player auction bids real money?', 'No. Live player auction bidding uses virtual team purses and points only.'],
            ['Draws & Scheduling', 'Can Peers Sports prevent court and player scheduling conflicts?', 'Yes. Our scheduler checks overlapping court and participant slots automatically when generating draws.'],
            ['Live Scoring', 'Which sports are supported for live scoring?', 'Cricket, Badminton, Football, Tennis, Pickleball, Table Tennis, Squash, Kabaddi, Padel, and Carrom.'],
            ['Streaming & Overlays', 'How do I add a live scoreboard to OBS or YouTube Live?', 'Copy your court overlay URL and add it as a Browser Source in OBS with a transparent background.'],
            ['Crew Marketplace', 'How is my phone number protected as a Crew member?', 'Your contact number stays hidden until you accept a booking request from an organizer.'],
            ['Certificates', 'Are digital certificates verifiable?', 'Yes. Every PDF certificate includes a unique verification code linked to the tournament.'],
        ];
        foreach ($faqs as $i => [$cat, $q, $a]) {
            Faq::create(['category' => $cat, 'question' => $q, 'answer' => $a, 'sort_order' => $i + 1]);
        }

        PlaySession::create([
            'host_id' => $admin->id,
            'title' => 'Sunday Morning Badminton Doubles',
            'sport' => 'badminton',
            'city' => 'Bengaluru',
            'venue' => 'Skyline Indoor Arena',
            'starts_at' => now()->addDays(2)->setTime(7, 30),
            'max_players' => 12,
            'skill_level' => 'Intermediate',
        ]);

        Academy::create([
            'organisation_id' => $orgs[0]->id,
            'name' => 'Skyline High-Performance Academy',
            'sport' => 'badminton',
            'city' => 'Bengaluru',
            'batches' => [
                ['name' => 'Morning U-15', 'coach' => 'Coach Prakash', 'schedule' => 'Mon-Fri 6:30 AM'],
                ['name' => 'Evening Adults', 'coach' => 'Coach Meera', 'schedule' => 'Tue-Sat 7:00 PM'],
            ],
        ]);

        Venue::create([
            'organisation_id' => $orgs[1]->id,
            'name' => 'Andheri Floodlit Turf & Courts',
            'city' => 'Mumbai',
            'address' => 'Link Road, Andheri West, Mumbai',
            'sports' => ['cricket', 'football', 'pickleball'],
            'hourly_rate_inr' => 1200,
        ]);
    }
}
