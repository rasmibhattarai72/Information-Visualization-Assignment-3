d3.csv("data/dataset.csv").then(function(data) {

    // 1. Clean the Data (Filter and Format)
    const cleanedData = [];
    data.forEach(d => {
        let edu = +d.EDUCATION;
        let limit = +d.LIMIT_BAL;
        
        // Only keep valid Education levels (1, 2, 3, 4)
        if (edu >= 1 && edu <= 4) {
            cleanedData.push({ education: edu, limit: limit });
        }
    });

    // 2. Group by Education and Calculate Average Limit
    const groupedMap = d3.rollup(
        cleanedData, 
        v => d3.mean(v, d => d.limit), // Calculate Average of 'limit'
        d => d.education               // Group by 'education'
    );

    // 3. Convert Map to Array (D3 needs a list of objects to draw)
    // We also map the numbers 1,2,3,4 to names like "Graduate", "University"
    const eduLabels = { 1: "Graduate", 2: "University", 3: "High School", 4: "Others" };
    
    const finalData = Array.from(groupedMap, ([key, value]) => ({
        education: eduLabels[key],  // Convert 1 -> "Graduate"
        avgLimit: value             // The calculated average
    }));

    // Sort the data 
    finalData.sort((a,b) => {
        return b.avgLimit - a.avgLimit;
    });

    console.log("Final Chart Data:", finalData);

    // Call the Draw Function
    drawChart(finalData);

}).catch(error => {
    console.error("Error loading data:", error);
});


function drawChart(data) {
    
    // 1. Setup the canvas dimensions and margins
    const margin = { top: 40, right: 20, bottom: 60, left: 70 };
    const width = 800 - margin.left - margin.right;
    const height = 500 - margin.top - margin.bottom;

    // Select the HTML div with id="chart" and add an SVG to it
    const svg = d3.select("#chart")
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .append("g") // Group element to offset the chart by margins
        .attr("transform", `translate(${margin.left},${margin.top})`);

    // 2. Create scales
 
    const x = d3.scaleBand()
        .domain(data.map(d => d.education)) 
        .range([0, width])
        .padding(0.2); // Space between bars

    const y = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.avgLimit)])
        .nice() // Rounds the top number (e.g., 220894 -> 250000)
        .range([height, 0]);

    // 3. DRAW AXES
    
    // Add X-Axis to the bottom
    svg.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(x));

    // Add Y-Axis to the left
    svg.append("g")
        .call(d3.axisLeft(y));

    
// 4. Draw Bars with Animation
    
    // 1. Create the Tooltip Div (Hidden by default)
    const tooltip = d3.select("body")
        .append("div")
        .attr("class", "tooltip");

    // 2. Draw the rectangles
    svg.selectAll(".bar")
        .data(data)
        .enter()
        .append("rect")
        .attr("class", "bar")
        .attr("x", d => x(d.education))
        .attr("width", x.bandwidth())
        // Animation Start State: Bars start at the bottom with 0 height
        .attr("y", height)
        .attr("height", 0)
        .attr("fill", "#69b3a2")
        // Event Listeners(The Interactive Part) 
        .on("mouseover", function(event, d) {
            // 1. Make tooltip visible
            tooltip.style("opacity", 1);
            // 2. Change bar color
            d3.select(this).attr("fill", "orange");
        })
        .on("mousemove", function(event, d) {
            // Move tooltip to mouse position
            tooltip
                .html(`Education: <strong>${d.education}</strong><br>Avg Limit: $${Math.round(d.avgLimit).toLocaleString()}`)
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 20) + "px");
        })
        .on("mouseleave", function(d) {
            // Hide tooltip and reset color
            tooltip.style("opacity", 0);
            d3.select(this).attr("fill", "#69b3a2");
        })
        // Animation
        .transition()
        .duration(800) // Animation takes 800ms
        .attr("y", d => y(d.avgLimit)) // Grow to final Y
        .attr("height", d => height - y(d.avgLimit)); // Grow to final Height


    //5. Add labels
    
    // X-axis Label
    svg.append("text")
       .attr("text-anchor", "middle")
       .attr("x", width / 2)
       .attr("y", height + margin.bottom - 10) // Position below axis
       .text("Education Level");

    // Y-axis Label
    svg.append("text")
       .attr("text-anchor", "middle")
       .attr("transform", "rotate(-90)") // Rotate text vertical
       .attr("y", -margin.left + 20) // Position left of axis
       .attr("x", -height / 2)
       .text("Average Credit Limit (NT$)");
}