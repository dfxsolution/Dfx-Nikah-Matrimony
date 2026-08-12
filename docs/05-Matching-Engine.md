# 05-Matching-Engine

## Compatibility Score Algorithm
The matchmaking engine calculates a percentage score using weights configured in `/admin/recommendations`:

$$Score = \sum (Weight_i \times Compatibility_i)$$

Where $Compatibility_i$ covers:
- **Age**: Difference matching.
- **Religiosity**: Madhhab and practice levels.
- **Location**: Country proximity.
- **Education & Occupation**: Aligning filters.
