// Waiting until document has loaded
window.onload = () => {

  // YOUR CODE GOES HERE
    d3.csv("cars.csv").then(data => {

        // Convert strings to numbers
        data.forEach(d => {
            d.hp = parseFloat(d["Horsepower(HP)"]);
            d.mpg = parseFloat(d["City Miles Per Gallon"]);
            d.price = parseFloat(d["Retail Price"]);
            d.type = d["Type"];
        });

        // Inspect numerical ranges
        console.log("Horsepower:", d3.extent(data, d => d.hp));
        console.log("City MPG:", d3.extent(data, d => d.mpg));
        console.log("Price:", d3.extent(data, d => d.price));

        // Inspect car categories
        console.log("Car types:", [...new Set(data.map(d => d.type))]);

        // Identify invalid values
        const invalid = data.filter(d =>
            !Number.isFinite(d.hp) || d.hp <= 0 ||
            !Number.isFinite(d.mpg) || d.mpg <= 0 ||
            !Number.isFinite(d.price) || d.price <= 0
        );

        console.log("Invalid rows:", invalid);

        // Detect suspicious fuel efficiency values
        const suspicious = data.filter(d => d.mpg > 100);

        console.table(suspicious);

        // Exclude invalid and suspicious data
        const cleanData = data.filter(d =>
            Number.isFinite(d.hp) && d.hp > 0 &&
            Number.isFinite(d.mpg) && d.mpg > 0 &&
            d.mpg <= 100 &&
            Number.isFinite(d.price) && d.price > 0
        );

        console.log("Clean data:", cleanData.length);

        // Define canvas dimensions
        const width = 800;
        const height = 500;
        const margin = 60;

        // Define X scale
        const x = d3.scaleLinear()
            .domain(d3.extent(cleanData, d => d.hp))
            .range([margin, width - margin]);

        // Define Y scale
        const y = d3.scaleLinear()
            .domain(d3.extent(cleanData, d => d.mpg))
            .range([height - margin, margin]);


        // Create SVG canvas
        const svg = d3.select("body")
            .append("svg")
            .attr("width", width)
            .attr("height", height);

        // Draw X axis
        svg.append("g")
            .attr("transform", `translate(0, ${height - margin})`)
            .call(d3.axisBottom(x));

        // Draw Y axis
        svg.append("g")
            .attr("transform", `translate(${margin}, 0)`)
            .call(d3.axisLeft(y));

        // Color scale
        const color = d3.scaleOrdinal()
            .domain([...new Set(cleanData.map(d => d.type))])
            .range(d3.schemeCategory10);

        // Size scale
        const size = d3.scaleSqrt()
            .domain([0, d3.max(cleanData, d => d.price)])
            .range([0, 12]);

        // Draw data points
        svg.selectAll("circle")
            .data(cleanData)
            .enter()
            .append("circle")
            .attr("cx", d => x(d.hp))
            .attr("cy", d => y(d.mpg))
            .attr("r", d => size(d.price))
            .attr("fill", d => color(d.type))
            .attr("opacity", 0.6);

        // X-axis label
        svg.append("text")
            .attr("x", width / 2)
            .attr("y", height - 15)
            .attr("text-anchor", "middle")
            .text("Horsepower (HP)");

        // Y-axis label
        svg.append("text")
            .attr("transform", "rotate(-90)")
            .attr("x", -height / 2)
            .attr("y", 18)
            .attr("text-anchor", "middle")
            .text("City Miles Per Gallon");

        // Color legend
        const legend = svg.append("g")
            .attr("transform", "translate(600, 70)");

        color.domain().forEach((type, i) => {
            legend.append("circle")
                .attr("cx", 0)
                .attr("cy", i * 25)
                .attr("r", 5)
                .attr("fill", color(type));

            legend.append("text")
                .attr("x", 15)
                .attr("y", i * 25 + 4)
                .text(type);
        });
        
        // Size legend
        const sizeLegend = svg.append("g")
            .attr("transform", "translate(600, 220)");

        sizeLegend.append("text")
            .attr("y", -15)
            .text("Retail Price ($)");

        [20000, 80000, 160000].forEach((price, i) => {
            sizeLegend.append("circle")
                .attr("cx", 0)
                .attr("cy", i * 35)
                .attr("r", size(price))
                .attr("fill", "gray")
                .attr("opacity", 0.6);

            sizeLegend.append("text")
                .attr("x", 20)
                .attr("y", i * 35 + 4)
                .text("$" + price.toLocaleString());
        });
        
        // Tooltip
        // Tooltip and hover effect
        svg.selectAll("circle")
            .filter(d => d && d.hp !== undefined)
            .on("mouseover", function() {
                d3.select(this)
                    .attr("opacity", 1)
                    .attr("stroke", "black")
                    .attr("stroke-width", 2);
            })
            .on("mouseout", function() {
                d3.select(this)
                    .attr("opacity", 0.6)
                    .attr("stroke", "none");
            })
            .append("title")
            .text(d => [
                d.Name,
                `Type: ${d.type}`,
                `Horsepower: ${d.hp} HP`,
                `City MPG: ${d.mpg}`,
                `Price: $${d.price.toLocaleString()}`
            ].join("\n"));

        // Create a details panel
        const details = d3.select("body")
            .append("div")
            .style("margin", "20px 60px")
            .style("padding", "15px")
            .style("border", "1px solid #ccc")
            .style("width", "400px")
            .html("Click a data point to select a car.");

        // Single point selection
        svg.selectAll("circle")
            .filter(d => d && d.hp !== undefined)
            .style("cursor", "pointer")
            .on("click", function(d) {

                details.html(`
                    <h3>${d.Name}</h3>
                    <p>Type: ${d.type}</p>
                    <p>Horsepower: ${d.hp} HP</p>
                    <p>City MPG: ${d.mpg}</p>
                    <p>Retail Price: $${d.price.toLocaleString()}</p>
                    <p>Dealer Cost: $${Number(d["Dealer Cost"]).toLocaleString()}</p>
                    <p>Engine Size: ${d["Engine Size (l)"]} L</p>
                `);
            });

    });
};