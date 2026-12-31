const width = 900;
const height = 600;
const nodes = [
{ id: "Alice", group: "AI" },
{ id: "Bob", group: "AI" },
{ id: "Charlie", group: "AI" },
{ id: "David", group: "AI" },
{ id: "Eva", group: "Data Science" },
{ id: "Frank", group: "Data Science" },
{ id: "Grace", group: "Data Science" },
{ id: "Helen", group: "Data Science" },
{ id: "Ian", group: "Web" },
{ id: "Jack", group: "Web" },
{ id: "Kate", group: "Web" },
{ id: "Leo", group: "Web" },
{ id: "Mia", group: "Cybersecurity" },
{ id: "Noah", group: "Cybersecurity" },
{ id: "Olivia", group: "Cybersecurity" },
{ id: "Paul", group: "Cybersecurity" },
{ id: "Queen", group: "Research" },
{ id: "Ryan", group: "Research" },
{ id: "Sophia", group: "Research" },
{ id: "Tom", group: "Research" }
];
const links = [
{ source: "Alice", target: "Bob" },
{ source: "Alice", target: "Charlie" },
{ source: "Bob", target: "David" },
{ source: "Charlie", target: "Eva" },
{ source: "Eva", target: "Frank" },
{ source: "Frank", target: "Grace" },
{ source: "Grace", target: "Helen" },
{ source: "Helen", target: "Ian" },
{ source: "Ian", target: "Jack" },
{ source: "Jack", target: "Kate" },
{ source: "Kate", target: "Leo" },
{ source: "Leo", target: "Mia" },
{ source: "Mia", target: "Noah" },
{ source: "Noah", target: "Olivia" },
{ source: "Olivia", target: "Paul" },
{ source: "Paul", target: "Queen" },
{ source: "Queen", target: "Ryan" },
{ source: "Ryan", target: "Sophia" },
{ source: "Sophia", target: "Tom" },
{ source: "Tom", target: "Alice" },
{ source: "David", target: "Grace" },
{ source: "Bob", target: "Frank" },
{ source: "Kate", target: "Noah" },
{ source: "Eva", target: "Queen" },
{ source: "Charlie", target: "Ryan" }
];
const color = d3.scaleOrdinal()
.domain(["AI", "Data Science", "Web", "Cybersecurity", "Research"])
.range(["#ff6b6b", "#4dabf7", "#51cf66", "#ffd43b", "#9775fa"]);
const svg = d3.select("#network")
.append("svg")
.attr("width", width)
.attr("height", height);
const tooltip = d3.select("body")
.append("div")
.attr("class", "tooltip");
const simulation = d3.forceSimulation(nodes)
.force("link", d3.forceLink(links).id(d => d.id).distance(120))
.force("charge", d3.forceManyBody().strength(-500))
.force("center", d3.forceCenter(width / 2, height / 2));
const link = svg.append("g")
.selectAll("line")
.data(links)
.enter()
.append("line")
.attr("stroke", "#999")
.attr("stroke-width", 2)
.attr("opacity", 0.7);
const node = svg.append("g")
.selectAll("circle")
.data(nodes)
.enter()
.append("circle")
.attr("r", 18)
.attr("fill", d => color(d.group))
.attr("stroke", "#333")
.attr("stroke-width", 1.5)
.call(drag(simulation))
.on("mouseover", function(event, d) {
tooltip
.style("opacity", 1)
.html(`<strong>${d.id}</strong><br>Group: ${d.group}`)
.style("left", event.pageX + 10 + "px")
.style("top", event.pageY - 20 + "px");
d3.select(this).attr("r", 25);
})
.on("mouseout", function() {
tooltip.style("opacity", 0);
d3.select(this).attr("r", 18);
});
const label = svg.append("g")
.selectAll("text")
.data(nodes)
.enter()
.append("text")
.text(d => d.id)
.attr("font-size", 12)
.attr("dx", 22)
.attr("dy", 4);
simulation.on("tick", () => {
link
.attr("x1", d => d.source.x)
.attr("y1", d => d.source.y)
.attr("x2", d => d.target.x)
.attr("y2", d => d.target.y);
node
.attr("cx", d => d.x)
.attr("cy", d => d.y);
label
.attr("x", d => d.x)
.attr("y", d => d.y);
});
function drag(simulation) {
return d3.drag()
.on("start", function(event, d) {
if (!event.active) simulation.alphaTarget(0.3).restart();
d.fx = d.x;
d.fy = d.y;
})
.on("drag", function(event, d) {
d.fx = event.x;
d.fy = event.y;
})
.on("end", function(event, d) {
if (!event.active) simulation.alphaTarget(0);
d.fx = null;
d.fy = null;
});
}