/* ---------- the pipeline film: one continuous shot (LIB.tower, library/04_m_tower.js), cut into three deck items at its holds ---------- */
const S_TOWER = LIB.tower();
return makeFilm(splitScene(S_TOWER, [S_TOWER.T.H2, S_TOWER.T.H3], ['intake', 'engines', 'actions']));
