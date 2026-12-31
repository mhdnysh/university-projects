// =====================================================
// SVG SETTINGS
// =====================================================

const width = 1800;
const height = 650;

const margin = {
    top: 100,
    right: 80,
    bottom: 100,
    left: 80
};

const timelineY = 320;

// =====================================================
// SVG
// =====================================================

const svg = d3.select("#timeline")
    .append("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("width", "100%")
    .attr("height", height);

// =====================================================
// Tooltip
// =====================================================

const tooltip = d3.select("#tooltip");

// =====================================================
// Global Variables
// =====================================================

let allData = [];
let filteredData = [];

// Color Scale
const colorScale = d3.scaleOrdinal(d3.schemeTableau10);

// =====================================================
// Load CSV
// =====================================================

d3.csv("World Important Dates.csv").then(function(data){

    // Convert Year to Number
    data.forEach(d=>{

        d.Year = +d.Year;

        if(isNaN(d.Year))
            d.Year = null;

    });

    // Remove invalid years
    data = data.filter(d=>d.Year !== null);

    allData = data;
    filteredData = data;

    populateFilters();

    drawTimeline(filteredData);

});
// =====================================================
// Populate Dropdown Filters
// =====================================================

function populateFilters(){

    const countries = [...new Set(allData.map(d=>d.Country))]
        .filter(d=>d && d !== "")
        .sort();

    const types = [...new Set(allData.map(d=>d["Type of Event"]))]
        .filter(d=>d && d !== "")
        .sort();

    countries.forEach(country=>{

        d3.select("#countryFilter")
            .append("option")
            .text(country)
            .attr("value",country);

    });

    types.forEach(type=>{

        d3.select("#typeFilter")
            .append("option")
            .text(type)
            .attr("value",type);

    });

}
// =====================================================
// Draw Timeline
// =====================================================

function drawTimeline(data){

    svg.selectAll("*").remove();

    updateDashboard(data);

    drawLegend(data);

    // Scale

    const xScale = d3.scaleLinear()

        .domain(d3.extent(data,d=>d.Year))

        .range([margin.left,width-margin.right]);

    // Axis

    const xAxis = d3.axisBottom(xScale)
        .ticks(15)
        .tickFormat(d3.format("d"));

    svg.append("g")
        .attr("class","axis")
        .attr("transform",`translate(0,${timelineY+90})`)
        .call(xAxis);

    // Timeline line

    svg.append("line")
        .attr("class","timeline-line")
        .attr("x1",margin.left)
        .attr("x2",width-margin.right)
        .attr("y1",timelineY)
        .attr("y2",timelineY);

    // Event groups

    const events = svg.selectAll(".event")
        .data(data)
        .enter()
        .append("g")
        .attr("class","event")
        .attr("transform",(d,i)=>{

            const offset = (i%8)*18;

            return `translate(${xScale(d.Year)},${timelineY-offset})`;

        });
     events.append("line")

        .attr("class","event-line")

        .attr("x1",0)

        .attr("x2",0)

        .attr("y1",0)

        .attr("y2",-60);

     events.append("circle")

        .attr("class","event-circle")

        .attr("r",6)

        .attr("fill",d=>colorScale(d["Type of Event"]))

        .on("mouseover",function(event,d){

            d3.select(this)
                .transition()
                .duration(150)
                .attr("r",10);

            tooltip
                .style("display","block")
                .html(`
                    <strong>${d["Name of Incident"]}</strong><br><br>

                    <b>Year:</b> ${d.Year}<br>

                    <b>Date:</b> ${d.Date}<br>

                    <b>Country:</b> ${d.Country}<br>

                    <b>Event Type:</b> ${d["Type of Event"]}<br>

                    <b>Outcome:</b> ${d.Outcome}
                `);

        })

        .on("mousemove",function(event){

            tooltip
                .style("left",(event.pageX+15)+"px")
                .style("top",(event.pageY+15)+"px");

        })

        .on("mouseout",function(){

            d3.select(this)

                .transition()

                .duration(150)

                .attr("r",6);

            tooltip.style("display","none");

        });

            // Event labels

     events.append("text")

        .attr("class","event-label")

        .attr("y",-75)

        .text(d=>{

            const name = d["Name of Incident"] || "";

            return name.length > 18
                ? name.substring(0,18)+"..."
                : name;

        });

}
// =====================================================
// Dashboard
// =====================================================

function updateDashboard(data){

    d3.select("#totalEvents")
        .text(data.length);

    d3.select("#earliestYear")
        .text(d3.min(data,d=>d.Year));

    d3.select("#latestYear")
        .text(d3.max(data,d=>d.Year));

    d3.select("#countryCount")
        .text(new Set(data.map(d=>d.Country)).size);

}
// =====================================================
// Legend
// =====================================================

function drawLegend(data){

    const legend = d3.select("#legend");

    legend.html("");

    const categories =
        [...new Set(data.map(d=>d["Type of Event"]))];

    categories.forEach(category=>{

        const item = legend.append("div")
            .attr("class","legend-item");

        item.append("div")
            .attr("class","legend-color")
            .style("background",
                colorScale(category));

        item.append("span")
            .text(category);

    });

}
// =====================================================
// Apply Filters
// =====================================================

function applyFilters(){

    const search =
        document.getElementById("search")
        .value
        .toLowerCase();

    const country =
        document.getElementById("countryFilter")
        .value;

    const type =
        document.getElementById("typeFilter")
        .value;

    filteredData = allData.filter(d=>{

        const searchMatch =
            (d["Name of Incident"] || "")
            .toLowerCase()
            .includes(search);

        const countryMatch =
            country==="All" ||
            d.Country===country;

        const typeMatch =
            type==="All" ||
            d["Type of Event"]===type;

        return searchMatch &&
               countryMatch &&
               typeMatch;

    });

    drawTimeline(filteredData);

}
// =====================================================
// Search
// =====================================================

document.getElementById("search")
.addEventListener("input",applyFilters);

// =====================================================
// Country Filter
// =====================================================

document.getElementById("countryFilter")
.addEventListener("change",applyFilters);

// =====================================================
// Event Type Filter
// =====================================================

document.getElementById("typeFilter")
.addEventListener("change",applyFilters);

// =====================================================
// Reset Button
// =====================================================

document.getElementById("resetBtn")
.addEventListener("click",()=>{

    document.getElementById("search").value="";

    document.getElementById("countryFilter").value="All";

    document.getElementById("typeFilter").value="All";

    applyFilters();

});