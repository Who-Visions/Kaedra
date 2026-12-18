//! Pose Engine CLI.
//!
//!   pose-engine list [--category C] [--family F] [--json]
//!   pose-engine search <terms...> [--top N] [--json]
//!   pose-engine resolve [--category C] [--family F] [--outfit O]
//!       [--setting S] [--angle A] [--gaze G] [--mood m1,m2]
//!       [--visible v1,v2] [--json] [--alternatives N]
//!   pose-engine show <id> [--json]
//!   pose-engine schema
//!   pose-engine tree

use pose_engine::{by_id, library, rank, resolve, search, tree, Query, COCO_KEYPOINTS, COCO_SKELETON};

fn usage() -> ! {
    eprintln!(
        "pose-engine: deterministic hierarchical fashion pose templates\n\n\
         list [--category C] [--family F] [--json]\n\
         search <terms...> [--top N] [--json]\n\
         resolve [--category C] [--family F] [--outfit O] [--setting S]\n\
                 [--angle A] [--gaze G] [--mood m1,m2] [--visible v1,v2]\n\
                 [--json] [--alternatives N]\n\
         show <id> [--json]\n\
         schema\n\
         tree"
    );
    std::process::exit(2);
}

fn split_csv(value: &str) -> Vec<String> {
    value
        .split(',')
        .map(|s| s.trim().to_lowercase())
        .filter(|s| !s.is_empty())
        .collect()
}

/// Parse `--flag value` pairs from args; returns (positionals, flags).
fn parse_args(args: &[String]) -> (Vec<String>, Vec<(String, String)>) {
    let mut positional = Vec::new();
    let mut flags = Vec::new();
    let mut i = 0;
    while i < args.len() {
        let arg = &args[i];
        if let Some(name) = arg.strip_prefix("--") {
            if i + 1 < args.len() && !args[i + 1].starts_with("--") {
                flags.push((name.to_string(), args[i + 1].clone()));
                i += 2;
            } else {
                // Boolean flag.
                flags.push((name.to_string(), "true".to_string()));
                i += 1;
            }
        } else {
            positional.push(arg.clone());
            i += 1;
        }
    }
    (positional, flags)
}

fn flag<'a>(flags: &'a [(String, String)], name: &str) -> Option<&'a str> {
    flags
        .iter()
        .find(|(n, _)| n == name)
        .map(|(_, v)| v.as_str())
}

fn has_flag(flags: &[(String, String)], name: &str) -> bool {
    flags.iter().any(|(n, _)| n == name)
}

fn print_pose_human(pose: &pose_engine::Pose, score: Option<i64>, reasons: &[String]) {
    println!("{}  ({})", pose.name, pose.id);
    println!("  category: {}  family: {}", pose.category, pose.family);
    println!("  angle: {}  gaze: {}  setting: {}", pose.camera_angle, pose.gaze, pose.setting);
    println!("  moods: {}", pose.mood_tags.join(", "));
    println!("  outfits: {}", pose.outfit_fit.join(", "));
    println!("  visible: {}", pose.visible.join(", "));
    if let Some(render) = &pose.source_render {
        println!("  source render: {render}");
    }
    println!("  {}", pose.description);
    println!("  prompt: {}", pose.prompt_hint);
    if let Some(score) = score {
        println!("  score: {score}  ({})", reasons.join(", "));
    }
}

fn main() {
    let argv: Vec<String> = std::env::args().skip(1).collect();
    if argv.is_empty() {
        usage();
    }
    let command = argv[0].as_str();
    let (positional, flags) = parse_args(&argv[1..]);
    let json = has_flag(&flags, "json");
    let lib = library();

    match command {
        "list" => {
            let category = flag(&flags, "category");
            let family = flag(&flags, "family");
            let poses: Vec<&pose_engine::Pose> = lib
                .poses
                .iter()
                .filter(|p| category.map_or(true, |c| p.category == c))
                .filter(|p| family.map_or(true, |f| p.family == f))
                .collect();
            if json {
                println!("{}", serde_json::to_string_pretty(&poses).unwrap());
            } else {
                println!("{} poses (schema: {})", poses.len(), lib.schema);
                for pose in poses {
                    println!("  {:<32} {:<11} {:<13} {}", pose.id, pose.category, pose.family, pose.name);
                }
            }
        }
        "search" => {
            if positional.is_empty() {
                eprintln!("search needs at least one term");
                usage();
            }
            let top: usize = flag(&flags, "top")
                .and_then(|v| v.parse().ok())
                .unwrap_or(5);
            let results = search(lib, &positional, top);
            if json {
                println!("{}", serde_json::to_string_pretty(&results).unwrap());
            } else {
                println!("search: {} -> {} result(s)", positional.join(" "), results.len());
                for (i, scored) in results.iter().enumerate() {
                    println!("{}. ", i + 1);
                    print_pose_human(&scored.pose, Some(scored.score), &scored.reasons);
                }
            }
        }
        "resolve" => {
            let query = Query {
                category: flag(&flags, "category").map(|s| s.to_lowercase()),
                family: flag(&flags, "family").map(|s| s.to_lowercase()),
                outfit: flag(&flags, "outfit").map(|s| s.to_lowercase()),
                setting: flag(&flags, "setting").map(|s| s.to_lowercase()),
                camera_angle: flag(&flags, "angle").map(|s| s.to_lowercase()),
                gaze: flag(&flags, "gaze").map(|s| s.to_lowercase()),
                mood: flag(&flags, "mood").map_or(Vec::new(), split_csv),
                visible: flag(&flags, "visible").map_or(Vec::new(), split_csv),
            };
            let (best, note) = resolve(lib, &query);
            let alternatives: usize = flag(&flags, "alternatives")
                .and_then(|v| v.parse().ok())
                .unwrap_or(0);
            if json {
                let ranked = rank(lib, &query);
                let alt: Vec<&pose_engine::ScoredPose> =
                    ranked.iter().skip(1).take(alternatives).collect();
                println!(
                    "{}",
                    serde_json::to_string_pretty(&serde_json::json!({
                        "resolved": best,
                        "fallback": note,
                        "alternatives": alt,
                    }))
                    .unwrap()
                );
            } else {
                println!("resolved via: {note}");
                print_pose_human(&best.pose, Some(best.score), &best.reasons);
                if alternatives > 0 {
                    let ranked = rank(lib, &query);
                    println!("\nalternatives:");
                    for scored in ranked.iter().skip(1).take(alternatives) {
                        println!("  {:<32} score {} ({})", scored.pose.id, scored.score, scored.reasons.join(", "));
                    }
                }
            }
        }
        "show" => {
            let id = positional.first().cloned().unwrap_or_else(|| usage());
            match by_id(lib, &id) {
                Some(pose) => {
                    if json {
                        println!("{}", serde_json::to_string_pretty(&pose).unwrap());
                    } else {
                        print_pose_human(pose, None, &[]);
                        println!("\nkeypoints (COCO 17, [x, y, v]):");
                        for (name, kp) in COCO_KEYPOINTS.iter().zip(pose.keypoints.iter()) {
                            println!("  {:<14} x={:.2} y={:.2} v={}", name, kp[0], kp[1], kp[2] as u8);
                        }
                        println!("\nskeleton edges ({} pairs):", COCO_SKELETON.len());
                        for (a, b) in COCO_SKELETON {
                            println!("  {} - {}", COCO_KEYPOINTS[a], COCO_KEYPOINTS[b]);
                        }
                    }
                }
                None => {
                    eprintln!("no pose with id '{id}'");
                    std::process::exit(1);
                }
            }
        }
        "schema" => {
            println!("schema: {} (version {})", lib.schema, lib.version);
            println!("{}", lib.schema_note);
            println!("\nkeypoints ({}):", COCO_KEYPOINTS.len());
            for (i, name) in COCO_KEYPOINTS.iter().enumerate() {
                println!("  {i:<2} {name}");
            }
            println!("\nskeleton edges: {} pairs", COCO_SKELETON.len());
            println!("categories: {}", lib.categories.join(", "));
            println!("families: {}", lib.families.join(", "));
        }
        "tree" => {
            let tree = tree(lib);
            if json {
                println!("{}", serde_json::to_string_pretty(&tree).unwrap());
            } else {
                for (category, families) in &tree {
                    println!("{category}");
                    for (family, ids) in families {
                        println!("  {family} ({}): {}", ids.len(), ids.join(", "));
                    }
                }
            }
        }
        _ => usage(),
    }
}
