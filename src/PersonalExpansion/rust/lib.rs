// Original pure deterministic simulation kernel. No filesystem, sockets, or external dependencies.
#[unsafe(no_mangle)]
pub extern "C" fn frontier_strength(agent: u32, compute: u32, memory: u32, cooling: u32, logistics: u32, strategy: u32, tools: u32) -> u32 {
    agent.saturating_mul(4)
        .saturating_add(compute.saturating_mul(3))
        .saturating_add(memory.saturating_mul(2))
        .saturating_add(cooling)
        .saturating_add(logistics)
        .saturating_add(strategy.saturating_sub(1).saturating_mul(2))
        .saturating_add(tools)
}

#[test]
fn bounded_examples() {
    assert_eq!(frontier_strength(1, 1, 1, 1, 1, 1, 0), 11);
    assert_eq!(frontier_strength(20, 10, 10, 10, 10, 10, 24), 192);
}
