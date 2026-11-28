# Vantage

On each render loop, the density of the dots on the screen is calculated. The density is kept below a maximum by zooming out. Dots stay the same size they were when they were added, so a dot's radius is determined by the zoom level. The visual size of a dot when it is first added is always the same. At the start, the maximum density is such that the fifth dot that doesn't overlap the others starts the zoom-out.
