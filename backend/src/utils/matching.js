const PROFICIENCY_BONUS = {
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
};

function normalizeSkill(name) {
  return String(name || '').trim().toLowerCase();
}

/**
 * Explainable skill matching:
 * - +10 points (plus proficiency bonus 1..3) for each skill a peer offers that the current student wants
 * - +6 points for each mutual exchange skill (the peer wants a skill the current student offers)
 * Only peers with at least one offered-skill match for the student's interests are returned.
 */
function computeSkillMatches(currentStudent, candidates) {
  const wantedMap = new Map(
    (currentStudent.skillsWanted || []).map((s) => [normalizeSkill(s.name), s])
  );
  const offeredSet = new Set(
    (currentStudent.skillsOffered || []).map((s) => normalizeSkill(s.name))
  );

  if (wantedMap.size === 0) {
    return [];
  }

  const results = [];

  for (const peer of candidates) {
    if (peer._id.toString() === currentStudent._id.toString()) {
      continue;
    }

    let score = 0;
    const matchedSkills = [];
    const mutualSkills = [];
    const reasons = [];

    for (const offered of peer.skillsOffered || []) {
      const key = normalizeSkill(offered.name);
      if (wantedMap.has(key)) {
        const bonus = PROFICIENCY_BONUS[offered.proficiency] || 1;
        score += 10 + bonus;
        matchedSkills.push({
          name: offered.name,
          proficiency: offered.proficiency,
        });
        reasons.push(
          `Teaches ${offered.name} (${offered.proficiency}), which you want to learn`
        );
      }
    }

    if (matchedSkills.length === 0) {
      continue;
    }

    for (const peerWanted of peer.skillsWanted || []) {
      const key = normalizeSkill(peerWanted.name);
      if (offeredSet.has(key)) {
        score += 6;
        mutualSkills.push(peerWanted.name);
        reasons.push(
          `Mutual exchange: wants to learn ${peerWanted.name}, which you can teach`
        );
      }
    }

    results.push({
      student: typeof peer.toSafeJSON === 'function' ? peer.toSafeJSON() : peer,
      score,
      isMutual: mutualSkills.length > 0,
      matchedSkills,
      mutualSkills,
      reasons,
    });
  }

  results.sort((a, b) => b.score - a.score || a.student.name.localeCompare(b.student.name));
  return results;
}

module.exports = {
  computeSkillMatches,
  normalizeSkill,
};
