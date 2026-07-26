# Autodesk Fusion feature catalog

This document is an exhaustive in-app feature catalog for Autodesk Fusion, historically known as Fusion 360. It is organized for browsing inside a web application and mirrors the exported ES module in `js/apps/fusion-features-data.js`.

Documented command and feature entries: **658**. UI chrome regions: **9**.

Availability varies by license, operating system, extension entitlement, preview status, and cloud service status. Names use common Fusion UI terminology and avoid speculative product branding.

## Table of contents

- Workspaces overview
- Design workspace tabs and commands
- Sketch tools, constraints, and dimensions
- Direct modeling vs parametric modeling
- Assemblies, joints, motion, and contact
- Generative Design workspace
- Render workspace
- Animation workspace
- Simulation study types and setup commands
- Manufacture workspace
- Drawings
- Electronics schematic, PCB, libraries, and 3D PCB
- Manage and Utilities
- Data panel, hubs, versions, and collaboration
- Preferences
- File formats
- Extensions
- Fusion UI chrome regions and light gray theme

## Workspaces overview

- **Design**: The main mechanical modeling workspace for sketches, parametric solid modeling, surfaces, sheet metal, mesh repair, T-spline forms, assemblies, construction geometry, inspection, and inserted reference data.
- **Generative Design**: Creates cloud-generated design alternatives from preserved geometry, obstacles, loads, constraints, objectives, materials, and manufacturing methods.
- **Render**: Produces realistic still images using appearances, lighting environments, decals, cameras, and local or cloud rendering.
- **Animation**: Creates exploded views, motion presentations, and assembly videos using storyboards, transforms, visibility, and camera actions.
- **Simulation**: Validates designs using finite element and related simulation studies, simplified simulation models, materials, loads, constraints, contacts, mesh, solve, and results.
- **Manufacture**: Creates CAM setups, toolpaths, additive builds, probing routines, NC programs, setup sheets, simulation, and post-processed machine code.
- **Drawing**: Creates 2D manufacturing drawings from Fusion designs with associative views, dimensions, annotations, tables, title blocks, and export formats.
- **Electronics**: Creates schematics, PCB layouts, electronic libraries, manufacturing outputs, and bidirectional 3D PCB synchronization with mechanical designs.
- **Manage and Utilities**: Cross-workspace management and utility commands handle parameters, document settings, automation, diagnostics, add-ins, extensions, and shared resources.
- **Data Panel, Hubs, Versions, and Collaboration**: Fusion stores designs in cloud projects and exposes collaboration, versioning, sharing, review, and administrative workflows through the Data Panel and browser.

## Design workspace tabs and commands

The main mechanical modeling workspace for sketches, parametric solid modeling, surfaces, sheet metal, mesh repair, T-spline forms, assemblies, construction geometry, inspection, and inserted reference data.

### Design modes

- **Parametric Design History**: Captures features in the timeline so dimensions, sketches, parameters, and feature order can be edited and recomputed.
- **Direct Modeling**: Edits faces, bodies, and components without a timeline, useful for imported geometry, quick concept edits, and history-free parts.
- **Base Feature**: Creates a direct-modeling island inside a parametric design for imported bodies, forms, or edits that should not be fully timeline driven.
- **Configurations**: Stores controlled variations of dimensions, features, components, materials, and suppression states in a single configurable design.
- **Components and Bodies**: Components represent parts or assemblies with origins and motion; bodies are geometry containers that should usually live inside components.

### Solid tab

Solid modeling tools create and edit watertight B-rep bodies for mechanical parts and assemblies.

#### Solid Create

- **Create Sketch**: Starts a 2D sketch on a plane or planar face so constrained profiles can drive solid features.
- **Box**: Creates a rectangular solid from two corner points and a height, or as a center-based primitive for quick block geometry.
- **Cylinder**: Creates a cylindrical solid from a center point, diameter, and height with join, cut, intersect, or new body operations.
- **Sphere**: Creates a spherical solid from a center point and diameter for balls, domes, or subtractive cutter geometry.
- **Torus**: Creates a ring-shaped solid from a major diameter and tube diameter, useful for seals, handles, and revolve-like reference parts.
- **Coil**: Creates helical geometry such as springs, threads, augers, or decorative spirals from pitch, revolutions, section, and operation controls.
- **Pipe**: Sweeps a circular or hollow section along a selected path to create tubing, wires, handles, or routed channels.
- **Extrude**: Pushes sketch profiles, faces, or regions linearly to create, cut, join, intersect, or create new solid bodies.
- **Revolve**: Rotates a sketch profile around an axis to create turned parts, bosses, grooves, bowls, pulleys, and axisymmetric cuts.
- **Sweep**: Moves a profile along a path while controlling orientation, taper, and guide rails for ribs, pipes, handles, and organic transitions.
- **Loft**: Blends between two or more profiles with optional rails, centerlines, continuity, and section control to create smooth transitional solids.
- **Rib**: Turns open sketch curves into thin reinforcing ribs that extend until they intersect existing solid geometry.
- **Web**: Creates multiple thin rib-like webs from sketch curves, often for molded parts, brackets, and internal support structures.
- **Hole**: Creates simple, counterbore, countersink, tapped, and clearance holes using face placement, sketch points, or concentric references.
- **Thread**: Applies cosmetic or modeled thread geometry to cylindrical faces using standard thread types, sizes, classes, and directions.
- **Emboss**: Wraps or projects sketch profiles onto faces to raise, engrave, or deboss logos, text, and surface details.
- **Boundary Fill**: Uses selected tools and cells to create precise solid regions from intersecting bodies, surfaces, and construction volumes.
- **Fluid Volume**: Creates internal or external fluid domains from enclosed solid geometry for downstream simulation and flow-related preparation.
- **Derive**: References bodies, components, sketches, parameters, or construction geometry from another design while maintaining an associative link.
- **Create Form**: Enters the Form environment and creates T-spline bodies that can later be converted into solid or surface geometry.
- **Pattern**: Creates rectangular, circular, or path-based copies of faces, features, bodies, or components with spacing and compute options.
- **Mirror**: Mirrors faces, features, bodies, or components about a plane to create symmetric geometry while reducing duplicated modeling work.

#### Solid Modify

- **Press Pull**: Contextually offsets faces, extrudes profiles, rounds edges, or edits existing feature dimensions depending on the selected geometry.
- **Fillet**: Rounds selected edges with constant, variable, chordal, or curvature-continuous options to reduce stress and improve manufacturability.
- **Chamfer**: Bevels selected edges using equal distance, two distance, or distance-and-angle controls for break edges and prepared transitions.
- **Shell**: Hollows a solid by removing selected faces and applying inside, outside, or both-side wall thickness.
- **Draft**: Tapers faces relative to a pull direction or parting line to support molding, casting, and release requirements.
- **Scale**: Uniformly or non-uniformly resizes bodies, faces, or components about a selected point.
- **Combine**: Performs boolean join, cut, or intersect operations between target and tool bodies, optionally keeping the tools.
- **Split Body**: Divides solid bodies using planes, faces, sketches, or surface tools to separate regions for manufacturing or design control.
- **Split Face**: Projects tools onto faces to divide them into selectable regions for appearance, draft, press-pull, or downstream operations.
- **Silhouette Split**: Splits faces at silhouette curves relative to a direction, commonly used for mold parting and draft workflows.
- **Move/Copy**: Translates, rotates, copies, or reorients bodies, faces, sketches, and components with free move or precise transform inputs.
- **Align**: Moves one object so selected points, axes, faces, or planes align with matching reference geometry.
- **Offset Face**: Moves selected faces normal to themselves to resize imported or direct-mode geometry without editing the original feature.
- **Replace Face**: Extends or trims selected faces until they match a replacement face, surface, or construction tool.
- **Delete Face**: Removes faces with heal, patch, or leave-open behavior, useful for simplifying imported solids and removing small features.
- **Remove**: Deletes selected features, bodies, or components from the timeline while preserving a more robust history relationship than raw delete.
- **Delete**: Deletes selected sketch, body, component, feature, or face data and may create timeline delete features in parametric mode.
- **Change Parameters**: Opens the parameter table where named user parameters, model dimensions, expressions, and units can be edited.
- **Physical Material**: Assigns engineering materials that drive mass properties, simulation properties, appearance defaults, and manufacturing context.
- **Appearance**: Assigns visual materials, colors, textures, and finish overrides to components, bodies, or faces.
- **Compute All**: Rebuilds the full timeline so suppressed errors, parameter changes, and dependency updates are resolved in order.
- **Suppress Feature**: Temporarily disables a timeline feature so design alternatives can be tested without deleting modeling history.
- **Edit Feature**: Reopens a timeline feature dialog to change inputs, extents, operations, objects, and options.
- **Edit Sketch**: Reopens the sketch that created a feature so dimensions, constraints, and profiles can be changed.
- **Reorder Timeline Feature**: Moves a feature earlier or later in the timeline when dependencies allow, changing how downstream geometry is generated.

### Surface tab

Surface tools create open or closed surface bodies for industrial design, repair, parting, trimming, and complex shape control.

- **Surface Extrude**: Extrudes sketch curves or open profiles into surface bodies with distance, direction, and operation controls.
- **Surface Revolve**: Revolves open or closed profiles around an axis to create surface-of-revolution geometry.
- **Surface Sweep**: Sweeps open or closed profiles along paths to create controlled surface strips or tubes.
- **Surface Loft**: Creates a smooth surface through multiple profiles with rails, centerlines, and continuity options.
- **Patch**: Creates a bounded surface over closed edges or sketch curves for caps, fills, and repair work.
- **Ruled Surface**: Creates surfaces extending from selected edges at a distance, angle, or tangent condition for parting and flange-like work.
- **Offset Surface**: Creates a surface body offset from selected faces at a specified distance.
- **Untrim**: Restores trimmed-away portions of a surface when the underlying surface definition still supports extension.
- **Extend Surface**: Extends surface edges by distance, to object, or with continuity settings.
- **Trim Surface**: Cuts away regions of surface bodies using curves, planes, faces, or other surface tools.
- **Stitch**: Joins adjacent surfaces into a quilt and can convert a watertight collection into a solid body.
- **Unstitch**: Separates faces from a solid or stitched surface body so they can be repaired or edited independently.
- **Thicken**: Adds thickness to a surface body to create a solid or thin-walled body.
- **Boundary Fill**: Creates solids or surfaces from closed cells formed by intersecting surfaces, solids, and construction tools.
- **Merge Surface**: Combines compatible adjacent surface faces into cleaner topology where continuity and boundaries allow.
- **Replace Face**: Rebuilds selected solid faces to match a target surface, helpful for imported geometry cleanup.
- **Delete Face**: Removes selected surface or solid faces and optionally heals surrounding topology.
- **Split Face**: Divides faces with sketches or surface tools to isolate regions for trimming, appearance, or sculpted edits.
- **Plane Cut**: Cuts surface or mesh-like bodies with a plane to remove excess geometry or create clean boundaries.
- **Match Surface**: Adjusts a surface edge to meet another edge with position, tangent, or curvature continuity.

### Mesh tab

Mesh tools import, repair, reduce, convert, and edit triangle or polygon meshes such as STL, OBJ, and 3MF data.

- **Insert Mesh**: Imports STL, OBJ, 3MF, or similar mesh data into the active design with units and orientation controls.
- **Create Mesh Section Sketch**: Creates sketch curves from a section through a mesh so reverse-engineered profiles can drive solid features.
- **Fit Curves to Mesh Section**: Fits arcs, lines, and splines to mesh section data for cleaner reconstruction sketches.
- **Convert Mesh**: Converts a mesh body into a faceted or prismatic B-rep body when the mesh is within supported complexity.
- **Generate Face Groups**: Segments mesh triangles into face groups that make prismatic conversion and region selection more manageable.
- **Reduce Mesh**: Simplifies a mesh by lowering triangle count while trying to preserve overall shape and critical edges.
- **Remesh**: Rebuilds mesh triangles with more even distribution for repair, smoothing, or downstream conversion.
- **Smooth Mesh**: Relaxes rough mesh areas to reduce noise, scan artifacts, and faceted transitions.
- **Plane Cut Mesh**: Slices a mesh with a plane and can fill the cut region to create a closed body.
- **Mesh Combine**: Joins, cuts, or intersects mesh bodies using boolean-style operations.
- **Separate Mesh**: Splits disconnected mesh shells into independent mesh bodies.
- **Mesh Shell**: Offsets mesh triangles to create wall thickness for printable or hollow mesh bodies.
- **Repair Mesh**: Finds and fixes holes, non-manifold edges, inverted normals, and other mesh defects.
- **Make Closed Mesh**: Attempts to fill openings so an open mesh becomes watertight enough for printing or conversion.
- **Erase and Fill**: Deletes selected mesh faces and fills the resulting opening with new triangles.
- **Reverse Normals**: Flips mesh face orientation when imported data displays inside-out or causes invalid operations.
- **Direct Edit Mesh**: Moves, deletes, smooths, or manipulates selected mesh regions without converting to B-rep.
- **Remesh by Face Group**: Rebuilds mesh regions while respecting detected or user-defined face group boundaries.

### Sheet Metal tab

Sheet metal tools create folded parts with rules for thickness, bend radius, relief, unfold, refold, and flat pattern output.

- **New Sheet Metal Component**: Creates a component governed by an active sheet metal rule for thickness, bends, corners, and relief.
- **Flange**: Creates sheet metal walls from sketch profiles or selected edges with bend, offset, and miter controls.
- **Contour Flange**: Sweeps a sheet profile along a path to create rolled, bent, or non-rectilinear sheet metal forms.
- **Bend**: Adds a bend along a selected line so a flat sheet body folds to a specified angle and radius.
- **Hem**: Rolls or folds sheet edges into open, closed, teardrop, or rolled hems for strength and safe edges.
- **Rip**: Cuts a seam through sheet metal geometry so closed corners or cylinders can unfold.
- **Corner Seam**: Adjusts overlapping flange corners with gap, overlap, relief, and seam style controls.
- **Unfold**: Temporarily flattens selected bends relative to a stationary face so cuts and features can be added in flat state.
- **Refold**: Returns unfolded bends to their folded state while preserving features added during the unfold operation.
- **Create Flat Pattern**: Generates a manufacturing flat pattern with bend lines, bend tables, and exportable 2D geometry.
- **Edit Flat Pattern**: Opens the flat pattern environment for bend annotations, orientation changes, and manufacturing cleanup.
- **Convert to Sheet Metal**: Converts a constant-thickness solid body into a sheet metal component using a selected stationary face.
- **Sheet Metal Rules**: Manages material thickness, K-factor, bend radius, relief shape, corner conditions, and unfold behavior.
- **Change Sheet Metal Rule**: Assigns a different rule to a sheet metal component so gauge and bend behavior update consistently.
- **Bend Override**: Overrides rule-based bend radius, relief, or unfold values for selected bends.
- **Flat Pattern DXF Export**: Exports flat pattern profiles, bend lines, and layer information for laser, waterjet, plasma, or punch workflows.

### Form tab

The Form environment creates and edits T-spline bodies for freeform, subdivision-like shape modeling.

- **Create Form**: Enters the T-spline Form environment where freeform bodies can be created and edited before returning to Design.
- **Form Box**: Creates a T-spline box with editable face counts for freeform block-out shapes.
- **Form Plane**: Creates a flat T-spline grid that can be pushed, pulled, and thickened into organic surfaces.
- **Form Cylinder**: Creates a cylindrical T-spline primitive with radial and height subdivisions.
- **Form Sphere**: Creates a spherical T-spline primitive for ergonomic grips, knobs, and organic concepts.
- **Form Torus**: Creates a ring-shaped T-spline body with editable tube and radial subdivisions.
- **Quadball**: Creates a mostly quad-based sphere-like body with cleaner pole behavior than a traditional latitude-longitude sphere.
- **Form Face**: Creates a single T-spline face or patch from selected points, edges, or sketches.
- **Edit Form**: Moves, rotates, scales, and manipulates T-spline vertices, edges, faces, and bodies with soft modification options.
- **Insert Edge**: Adds edge loops or individual edges to increase local control and sharpen transitions.
- **Insert Point**: Adds vertices to T-spline faces or edges for localized shape control.
- **Crease**: Sharpens selected T-spline edges or vertices so the converted body has hard boundaries.
- **Uncrease**: Removes crease weighting from selected T-spline elements to restore smooth subdivision behavior.
- **Bridge**: Connects two sets of T-spline edges with new faces to close gaps or create transitions.
- **Fill Hole**: Fills open T-spline boundaries with new faces while preserving a valid body.
- **Weld Vertices**: Merges adjacent T-spline vertices to close seams or simplify local topology.
- **Unweld Edge**: Separates connected T-spline edges so neighboring regions can move independently.
- **Slide Edge**: Moves edges along surrounding topology without dramatically changing the overall form.
- **Merge Edge**: Combines adjacent T-spline edges to simplify topology and remove unnecessary loops.
- **Subdivide**: Adds subdivisions to selected T-spline faces for more detailed form control.
- **Form Thicken**: Adds thickness to selected T-spline surfaces before or during conversion.
- **Symmetry**: Creates or edits mirror symmetry relationships so T-spline changes update across a symmetry plane.
- **Match**: Matches T-spline edges to sketch curves or model edges with position, tangent, or curvature intent.
- **Repair Body**: Identifies and helps fix invalid T-spline topology such as star points, holes, and self-intersections.
- **Convert Form**: Converts a valid T-spline body into a B-rep solid or surface for downstream modeling.
- **Finish Form**: Exits the Form environment and commits the T-spline result into the design timeline.

### Assemble tab

Assembly tools create components, define relationships, manage motion, and evaluate mechanical interaction.

- **New Component**: Creates an internal or external component with its own origin, bodies, sketches, and assembly identity.
- **Joint**: Positions two components and defines their relative degrees of freedom using joint origins and joint types.
- **As-Built Joint**: Defines motion between components that are already correctly positioned in the assembly.
- **Joint Origin**: Creates reusable origin references at points, edges, faces, or between selections for accurate joint placement.
- **Rigid Joint**: Locks two components together with no relative motion while preserving assembly structure.
- **Revolute Joint**: Allows one rotational degree of freedom around an axis for hinges, shafts, and pivots.
- **Slider Joint**: Allows one translational degree of freedom along an axis for rails, pistons, and linear guides.
- **Cylindrical Joint**: Allows rotation and translation along the same axis for pins in slots, shafts, and telescoping parts.
- **Pin-Slot Joint**: Allows rotation around one axis and translation along a perpendicular slot direction.
- **Planar Joint**: Allows two translations and one rotation within a plane for sliding plates and planar mechanisms.
- **Ball Joint**: Allows three rotational degrees of freedom around a point for spherical sockets and linkages.
- **Rigid Group**: Locks multiple selected components together so they move as a single rigid assembly member.
- **Motion Link**: Relates motion between two joints using a ratio, such as gear rotation, rack travel, or synchronized slides.
- **Drive Joint**: Animates a joint through its range to inspect clearances, limits, and mechanism behavior.
- **Joint Limits**: Constrains joint translation or rotation to minimum, maximum, and rest positions.
- **Contact Set**: Defines components that should physically stop when their geometry collides during motion.
- **Enable Contact**: Turns contact solving on for selected components or contact sets during assembly motion.
- **Motion Study**: Creates time-based joint motion inputs and outputs for mechanism evaluation and presentation.
- **Capture Position**: Stores the current assembly component positions in the timeline after components are moved.
- **Revert Position**: Returns moved components to the last captured or computed assembly position.
- **Ground**: Fixes a component in assembly space so other parts can be positioned relative to it.
- **Component Color Cycling Toggle**: Temporarily assigns different colors to components to make assembly boundaries easier to see.

### Construct tab

Construction geometry creates planes, axes, and points that serve as stable references for sketches, features, measurements, and joints.

- **Offset Plane**: Creates a construction plane parallel to a selected plane or planar face at a specified distance.
- **Plane at Angle**: Creates a construction plane rotated around a selected edge or axis by a specified angle.
- **Tangent Plane**: Creates a plane tangent to a curved face and oriented by an additional reference.
- **Midplane**: Creates a plane halfway between two selected planar faces or planes.
- **Plane Through Two Edges**: Creates a plane using two selected linear edges or axes when their relationship defines a valid plane.
- **Plane Through Three Points**: Creates a plane through any three non-collinear points or vertices.
- **Plane Along Path**: Creates a plane normal to a selected path at a specified distance or parameter along the curve.
- **Axis Through Cylinder/Cone/Torus**: Creates a center axis from cylindrical, conical, or toroidal geometry.
- **Axis Perpendicular at Point**: Creates an axis perpendicular to a selected face or plane through a selected point.
- **Axis Through Two Points**: Creates an axis through two selected points, vertices, or sketch points.
- **Axis Through Edge**: Creates a construction axis from a selected linear edge or sketch line.
- **Point at Vertex**: Creates a construction point at an existing vertex or sketch point.
- **Point Through Three Planes**: Creates a point at the intersection of three selected planes or planar faces.
- **Point at Center of Circle/Sphere/Torus**: Creates a point at the center of circular, spherical, or toroidal geometry.
- **Point Along Path**: Creates a point at a specified distance or percentage along an edge, curve, or sketch path.

### Inspect tab

Inspection tools measure, analyze, and visualize model quality, fit, mass, and manufacturability.

- **Measure**: Reports distances, angles, areas, loop lengths, coordinates, and selected geometry properties.
- **Section Analysis**: Creates a live cutaway through the model using a plane or face to inspect internal geometry.
- **Interference**: Finds overlapping solid volumes between selected components or bodies.
- **Zebra Analysis**: Displays reflection stripes across faces to evaluate surface continuity and highlight ripples.
- **Draft Analysis**: Colors faces by draft angle relative to a pull direction to evaluate molding or casting release.
- **Curvature Map Analysis**: Colors faces by curvature to reveal flat, convex, concave, and rapidly changing regions.
- **Isocurve Analysis**: Displays isoparametric curves on surfaces to evaluate flow, patch layout, and surface quality.
- **Minimum Radius Analysis**: Highlights areas below a target radius that may cause machining, forming, or stress problems.
- **Accessibility Analysis**: Evaluates whether selected faces are reachable from a tool direction, useful for CNC planning.
- **Center of Mass**: Displays the center of mass for selected components or bodies based on assigned physical materials.
- **Properties**: Reports mass, volume, density, area, bounding box, moments, and other selected object metadata.
- **Curvature Comb**: Displays combs on sketch or surface curves to evaluate smoothness and curvature transitions.
- **Section View**: Temporarily cuts the canvas display without necessarily creating a persistent analysis feature.
- **Show Degrees of Freedom**: Displays component motion freedoms to diagnose under-constrained assemblies.

### Insert tab

Insert tools bring external data, reference images, purchased parts, decals, and linked designs into the active model.

- **Insert Derive**: Places associative geometry and parameters from another Fusion design into the current design.
- **Insert into Current Design**: Inserts an external Fusion design as a linked or copied component in the active assembly.
- **Insert Mesh**: Imports mesh files such as STL, OBJ, or 3MF for reference, conversion, repair, or additive workflows.
- **Insert SVG**: Places SVG vector curves into a sketch for logos, laser profiles, labels, and decorative geometry.
- **Insert DXF**: Imports DXF curves into a sketch for profiles, flat patterns, waterjet paths, or reference geometry.
- **Insert Canvas**: Places an image on a plane or face for tracing, visual reference, or concept modeling.
- **Calibrate Canvas**: Scales an inserted canvas by assigning a real dimension between two picked points.
- **Edit Canvas**: Adjusts canvas opacity, display side, position, scale, and orientation.
- **Insert Decal**: Applies an image to a face as a decal for labels, branding, screens, and visual prototypes.
- **Insert McMaster-Carr Component**: Browses and inserts supplier hardware such as screws, bearings, springs, and fittings into the design.
- **Insert Manufacturer Part**: Imports manufacturer CAD content from supported catalogs or connected part services.
- **Insert Fastener**: Places standard fasteners from Fusion's fastener workflow where available.
- **Insert PCB**: References electronics board geometry in the mechanical design for enclosure and clearance work.
- **Attach Canvas**: Associates a reference image with selected geometry so it remains available for modeling and inspection.

### Select tab

Selection tools control what can be picked and how large sets of entities are gathered for commands.

- **Selection Filters**: Limits selection to components, bodies, faces, edges, vertices, sketch curves, joints, or other object types.
- **Select All**: Selects all visible selectable objects in the current context.
- **Invert Selection**: Replaces the current selection with everything selectable that was not selected.
- **Window Selection**: Selects objects inside or crossing a dragged rectangular window depending on drag direction.
- **Freeform Selection**: Selects objects inside a lasso-like freeform selection boundary.
- **Paint Selection**: Adds items by dragging across faces, edges, or bodies like a brush.
- **Select Through**: Allows picking geometry behind front-facing objects when dense assemblies overlap in the view.
- **Select Other**: Cycles through hidden or overlapping selectable objects under the cursor.
- **Select by Name**: Uses browser names or search to select matching components, bodies, sketches, or features.
- **Selection Sets**: Stores named sets of selected objects for reuse in commands and complex models.
- **Component Priority**: Prioritizes component selection in the canvas to reduce accidental face or body picks.
- **Body Priority**: Prioritizes body selection when working with multi-body parts.
- **Face Priority**: Prioritizes face selection for direct editing, appearance, split, and surface workflows.
- **Edge Priority**: Prioritizes edge selection for fillets, chamfers, measurements, and construction references.

### Utilities and Manage tab

Utility and management tools handle parameters, scripts, add-ins, repair, automation, and administrative model operations.

- **Change Parameters**: Edits user and model parameters, expressions, units, comments, and favorites in a central table.
- **Scripts and Add-Ins**: Runs Python or JavaScript automation scripts and manages installed add-ins.
- **Add-Ins**: Loads persistent extensions to Fusion's UI and API behavior for custom workflows.
- **API Log**: Records command and API activity for debugging scripts or learning automation patterns.
- **Purge Unused**: Removes unused appearances, materials, or other unused resources where supported.
- **Repair Body**: Attempts to diagnose and fix invalid solid, surface, or mesh body conditions.
- **Find Features**: Searches timeline or browser items by name to locate sketches, features, bodies, or components.
- **Capture Design History**: Turns timeline capture back on for a direct design so subsequent operations become parametric.
- **Do Not Capture Design History**: Turns timeline capture off to edit the model directly without ordered feature history.

## Sketch tools, constraints, and dimensions

Sketches define parametric 2D and 3D curves used by solid, surface, sheet metal, form, drawing, and manufacturing workflows.

### Sketch create tools

- **Line**: Creates straight sketch segments and can chain connected lines and arcs.
- **Two-Point Rectangle**: Creates a rectangle from opposite corners with horizontal and vertical constraints.
- **Three-Point Rectangle**: Creates a rotated rectangle from a base edge and height point.
- **Center Rectangle**: Creates a rectangle from a center point and corner point for symmetric layouts.
- **Center Diameter Circle**: Creates a circle from center point and diameter.
- **Two-Point Circle**: Creates a circle from two endpoints defining its diameter.
- **Three-Point Circle**: Creates a circle through three selected points.
- **Two-Tangent Circle**: Creates a circle tangent to two curves with a picked size or position.
- **Three-Tangent Circle**: Creates a circle tangent to three selected sketch or model curves.
- **Center Point Arc**: Creates an arc from center, start, and end points.
- **Tangent Arc**: Creates an arc tangent to the previous curve segment.
- **Three-Point Arc**: Creates an arc through start, end, and third point.
- **Ellipse**: Creates an ellipse from center, major axis, and minor axis points.
- **Center-to-Center Slot**: Creates a slot from the centers of its end arcs and a width.
- **Overall Slot**: Creates a slot from total length and width inputs.
- **Center Point Slot**: Creates a slot centered around a midpoint with length and width controls.
- **Three-Point Arc Slot**: Creates a curved slot defined by arc points and width.
- **Center Point Arc Slot**: Creates a curved slot from center, angle, radius, and width inputs.
- **Inscribed Polygon**: Creates a polygon sized by a circle inside its sides.
- **Circumscribed Polygon**: Creates a polygon sized by a circle through its vertices.
- **Edge Polygon**: Creates a polygon from one edge and side count.
- **Fit Point Spline**: Creates a spline passing through selected fit points.
- **Control Point Spline**: Creates a spline controlled by a polygon of control vertices.
- **Conic Curve**: Creates conic sketch geometry with rho control for ellipse, parabola, or hyperbola-like curvature.
- **Point**: Places sketch points for holes, references, constraints, and construction geometry.
- **Text**: Creates sketch text that can drive emboss, extrude, engraving, or drawing geometry.
- **Project**: Projects model edges, sketch curves, or faces into the active sketch with associative links.
- **Include 3D Geometry**: Includes non-planar model edges or curves as 3D sketch references.
- **Intersect**: Creates sketch curves where selected model geometry intersects the sketch plane.
- **Offset**: Creates parallel sketch curves at a specified distance from selected curves.
- **Mirror**: Mirrors selected sketch geometry across a sketch line.
- **Rectangular Pattern**: Patterns sketch entities in one or two directions.
- **Circular Pattern**: Patterns sketch entities around a center point.

### Sketch modify tools

- **Sketch Dimension**: Adds driving or driven dimensions to control sketch size, position, and angle.
- **Trim**: Removes curve portions bounded by intersections.
- **Extend**: Extends a curve until it intersects another curve or boundary.
- **Sketch Fillet**: Rounds sketch corners by adding tangent arcs and trimming adjacent curves.
- **Sketch Chamfer**: Bevels sketch corners with equal distance, two distance, or distance-angle controls.
- **Break**: Splits sketch curves at selected points or intersections.
- **Move/Copy Sketch**: Moves, rotates, or copies sketch entities using transform manipulators or exact inputs.
- **Scale Sketch**: Scales selected sketch entities about a base point.
- **Stretch**: Moves selected sketch regions while preserving connected geometry outside the stretch window.
- **Construction Toggle**: Converts sketch entities between profile geometry and construction reference geometry.
- **Fix/UnFix**: Locks or unlocks sketch entities in place.
- **Show Profile**: Controls whether closed sketch regions appear as selectable profiles.

### Sketch constraints

- **Coincident**: Constrains a point to another point or curve.
- **Collinear**: Constrains two lines to lie on the same infinite line.
- **Concentric**: Constrains arcs, circles, or ellipses to share a center.
- **Midpoint**: Constrains a point to the midpoint of a line or arc.
- **Parallel**: Keeps two lines or linear edges parallel.
- **Perpendicular**: Keeps two curves at a 90-degree relationship.
- **Horizontal/Vertical**: Constrains a line or pair of points to the sketch horizontal or vertical direction.
- **Tangent**: Makes curves touch with matching direction at their contact point.
- **Equal**: Makes line lengths or circle and arc radii equal.
- **Symmetry**: Makes two entities symmetric about a selected centerline.
- **Curvature**: Creates curvature-continuous relationship between supported curves.
- **Smooth**: Applies smooth continuity between spline segments or connected curves where supported.
- **Fix**: Fully fixes selected sketch entities so they cannot move until unfixed.
- **Constraint Inference**: Automatically suggests constraints while sketching based on cursor position and nearby geometry.
- **Show Constraints**: Displays constraint glyphs so relationships can be inspected and edited.
- **Delete Constraint**: Removes selected constraint glyphs when a sketch needs additional freedom.

### Sketch dimensions and parameter concepts

- **Linear Dimension**: Controls horizontal, vertical, or aligned distance between points, lines, or geometry.
- **Aligned Dimension**: Controls true distance along the direction between two selected references.
- **Angular Dimension**: Controls angle between lines or around arc references.
- **Radius Dimension**: Controls arc, circle, or fillet radius.
- **Diameter Dimension**: Controls circle or cylindrical profile diameter.
- **Driven Dimension**: Reports a measurement without driving geometry when the value is already constrained.
- **Equation Dimension**: Uses expressions involving numbers, units, parameters, and other dimensions.
- **User Parameter**: Defines named values that can drive multiple sketches and features.
- **Model Parameter**: A dimension created by sketches or features that can be referenced by name or expression.
- **Fully Constrained State**: Indicates a sketch has enough dimensions and constraints to remove all unintended freedom.

## Direct modeling vs parametric modeling

Fusion supports both history-based parametric modeling and direct modeling. The best workflow depends on whether edits should replay through an ordered feature history or act directly on current geometry.

- **Parametric Design History**: Captures features in the timeline so dimensions, sketches, parameters, and feature order can be edited and recomputed.
- **Direct Modeling**: Edits faces, bodies, and components without a timeline, useful for imported geometry, quick concept edits, and history-free parts.
- **Base Feature**: Creates a direct-modeling island inside a parametric design for imported bodies, forms, or edits that should not be fully timeline driven.
- **Configurations**: Stores controlled variations of dimensions, features, components, materials, and suppression states in a single configurable design.
- **Components and Bodies**: Components represent parts or assemblies with origins and motion; bodies are geometry containers that should usually live inside components.

- **Parametric workflow guidance**: Use sketches, named parameters, timeline features, components, and editable feature dialogs when the design must update predictably across sizes or variants. Rebuild with Compute All after major parameter or dependency changes.

- **Direct workflow guidance**: Use direct editing for imported geometry, quick face changes, defeaturing, and concept exploration where maintaining a strict feature recipe is less important. Base Features allow direct edits to coexist inside a history-based design.

## Assemblies, joints, motion, and contact

Assembly tools create components, define relationships, manage motion, and evaluate mechanical interaction.

- **New Component**: Creates an internal or external component with its own origin, bodies, sketches, and assembly identity.
- **Joint**: Positions two components and defines their relative degrees of freedom using joint origins and joint types.
- **As-Built Joint**: Defines motion between components that are already correctly positioned in the assembly.
- **Joint Origin**: Creates reusable origin references at points, edges, faces, or between selections for accurate joint placement.
- **Rigid Joint**: Locks two components together with no relative motion while preserving assembly structure.
- **Revolute Joint**: Allows one rotational degree of freedom around an axis for hinges, shafts, and pivots.
- **Slider Joint**: Allows one translational degree of freedom along an axis for rails, pistons, and linear guides.
- **Cylindrical Joint**: Allows rotation and translation along the same axis for pins in slots, shafts, and telescoping parts.
- **Pin-Slot Joint**: Allows rotation around one axis and translation along a perpendicular slot direction.
- **Planar Joint**: Allows two translations and one rotation within a plane for sliding plates and planar mechanisms.
- **Ball Joint**: Allows three rotational degrees of freedom around a point for spherical sockets and linkages.
- **Rigid Group**: Locks multiple selected components together so they move as a single rigid assembly member.
- **Motion Link**: Relates motion between two joints using a ratio, such as gear rotation, rack travel, or synchronized slides.
- **Drive Joint**: Animates a joint through its range to inspect clearances, limits, and mechanism behavior.
- **Joint Limits**: Constrains joint translation or rotation to minimum, maximum, and rest positions.
- **Contact Set**: Defines components that should physically stop when their geometry collides during motion.
- **Enable Contact**: Turns contact solving on for selected components or contact sets during assembly motion.
- **Motion Study**: Creates time-based joint motion inputs and outputs for mechanism evaluation and presentation.
- **Capture Position**: Stores the current assembly component positions in the timeline after components are moved.
- **Revert Position**: Returns moved components to the last captured or computed assembly position.
- **Ground**: Fixes a component in assembly space so other parts can be positioned relative to it.
- **Component Color Cycling Toggle**: Temporarily assigns different colors to components to make assembly boundaries easier to see.

## Generative Design workspace

Creates cloud-generated design alternatives from preserved geometry, obstacles, loads, constraints, objectives, materials, and manufacturing methods.

- **Edit Model**: Prepares a special model variant for generative setup without permanently changing the source design.
- **Preserve Geometry**: Marks bodies or regions that must remain in every generated outcome.
- **Obstacle Geometry**: Marks keep-out regions that generated material must avoid for motion, assembly, tooling, or service clearance.
- **Starting Shape**: Provides an initial volume that can guide generated material distribution.
- **Connector Obstacle**: Defines cylindrical or fastener-like keep-out space around bolts, pins, or connectors.
- **Structural Constraint**: Fixes faces, edges, or vertices to represent supports, mounts, and boundary conditions.
- **Structural Load**: Applies forces, pressures, moments, or bearing loads that outcomes must withstand.
- **Objectives**: Sets goals such as minimize mass or maximize stiffness while meeting factor-of-safety requirements.
- **Manufacturing Method**: Constrains outcomes for additive, 2.5-axis milling, 3-axis milling, 5-axis milling, casting, or unconstrained fabrication.
- **Materials**: Chooses material candidates so generated outcomes can be compared by mass, stiffness, cost, and manufacturability.
- **Study Settings**: Controls resolution, safety factor, symmetry, load cases, and generation settings.
- **Pre-Check**: Validates the setup for missing loads, constraints, materials, preserved geometry, or manufacturing settings.
- **Generate**: Submits the study to cloud solving and returns multiple design outcomes.
- **Explore Outcomes**: Filters and compares generated shapes using performance, mass, cost, material, and manufacturing criteria.
- **Compare**: Places selected outcomes side by side with metrics and preview geometry.
- **Create Design**: Converts a selected generative outcome into an editable Fusion design for refinement.
- **Export Outcome**: Exports outcome geometry for downstream validation, manufacturing, or external review.
- **Automated Modeling**: Generates connection-body suggestions from selected interfaces and obstacles for rapid concept exploration.

## Render workspace

Produces realistic still images using appearances, lighting environments, decals, cameras, and local or cloud rendering.

- **Appearance**: Assigns visual materials, textures, colors, and finishes to faces, bodies, and components.
- **Texture Map Controls**: Adjusts texture scale, rotation, position, and projection for applied appearances.
- **Scene Settings**: Controls environment, ground plane, reflections, exposure, focal length, and image background.
- **Environment Library**: Chooses HDR-like lighting environments for studio, product, outdoor, or neutral render looks.
- **Decal**: Places image labels or graphics on model faces for realistic product visualization.
- **In-Canvas Render**: Progressively ray traces the active viewport so material and lighting choices can be previewed interactively.
- **Render**: Creates a final local or cloud render at a specified size, quality, and file format.
- **Cloud Render**: Submits rendering to Autodesk cloud services when available to free local compute resources.
- **Render Gallery**: Stores completed renders and makes them available for download, review, or comparison.
- **Capture Image**: Exports the current canvas view as a raster image without running a full render.
- **Turntable**: Creates a rotating product visualization around the model.
- **Depth of Field**: Uses camera focus distance and aperture controls to blur foreground or background areas.

## Animation workspace

Creates exploded views, motion presentations, and assembly videos using storyboards, transforms, visibility, and camera actions.

- **Storyboard**: Stores a sequence of component transforms, camera moves, visibility changes, and annotations over time.
- **Transform Components**: Moves or rotates components at a point in the storyboard to create animated assembly steps.
- **Auto Explode**: Automatically separates assembly components outward to create a quick exploded view.
- **Manual Explode**: Lets the user define exact explode directions and distances for selected components.
- **Trail Lines**: Displays motion paths that clarify where exploded components moved from.
- **Camera View**: Records camera positions and transitions as part of an animation storyboard.
- **Visibility**: Shows or hides components during the animation to stage assembly or service steps.
- **Annotation**: Adds callouts or labels to explain assembly steps and important parts.
- **Publish Video**: Exports the storyboard as a video for sharing assembly, installation, or service instructions.
- **Restore Home**: Returns components to their original unexploded assembly positions.

## Simulation study types and setup commands

Validates designs using finite element and related simulation studies, simplified simulation models, materials, loads, constraints, contacts, mesh, solve, and results.

### Study types

- **Static Stress**: Calculates stress, displacement, reaction force, strain, and safety factor under static loads and constraints.
- **Modal Frequencies**: Finds natural frequencies and mode shapes to evaluate vibration risks.
- **Thermal**: Solves steady thermal behavior from heat sources, convection, radiation, temperature, and conduction inputs.
- **Thermal Stress**: Combines temperature results with structural constraints to calculate thermal expansion stress and deformation.
- **Structural Buckling**: Estimates buckling load factors and mode shapes for slender or compression-loaded structures.
- **Nonlinear Static Stress**: Handles large deformation, nonlinear material behavior, or contact conditions beyond linear static assumptions when available.
- **Event Simulation**: Simulates time-dependent impacts, drops, and transient structural events when the entitlement supports it.
- **Shape Optimization**: Removes inefficient material from a design space based on loads and constraints to suggest lighter geometry.
- **Injection Molding**: Evaluates plastic fill behavior, confidence, pressure, temperature, and defect risks for molded parts where available.
- **Electronics Cooling**: Estimates airflow and heat behavior around electronics assemblies where available through supported simulation capabilities.

### Simulation setup and result commands

- **New Simulation Model**: Creates a simulation-specific model copy where geometry can be simplified without changing the design model.
- **New Study**: Creates a study type and stores its materials, constraints, loads, mesh, and result settings.
- **Simplify**: Removes small details, fillets, holes, or components that do not affect simulation goals.
- **Assign Materials**: Sets simulation material properties such as elastic modulus, density, thermal conductivity, and yield strength.
- **Structural Constraints**: Applies fixed, pinned, frictionless, remote, or prescribed displacement constraints depending on study type.
- **Structural Loads**: Applies force, pressure, bearing load, moment, gravity, or remote load inputs.
- **Thermal Loads**: Applies temperature, heat power, convection, radiation, or internal heat generation.
- **Contacts**: Defines bonded, separation, sliding, rough, or other interaction assumptions between touching bodies.
- **Connector**: Represents bolts, pins, springs, or remote connectors without fully modeling every detail.
- **Mesh**: Generates finite element mesh using element size, curvature refinement, and adaptive controls.
- **Local Mesh Control**: Refines mesh around selected faces, edges, or bodies where gradients or stress concentrations matter.
- **Solve**: Runs the study locally or in the cloud depending on capability and selected solve options.
- **Results**: Displays stress, displacement, temperature, factor of safety, frequency, mode shape, or other study results.
- **Probe**: Reads exact result values at selected nodes, faces, or regions.
- **Animate Results**: Animates deformation, mode shapes, or transient result steps for interpretation.
- **Compare Results**: Compares multiple studies or load cases side by side.
- **Convergence**: Checks whether mesh refinement is stabilizing key result values.
- **Simulation Report**: Generates a report with setup, assumptions, images, result plots, and study metadata.

## Manufacture workspace

Creates CAM setups, toolpaths, additive builds, probing routines, NC programs, setup sheets, simulation, and post-processed machine code.

### Setup And Management

- **Setup**: Defines operation type, work coordinate system, stock, model selection, fixtures, and machining origin.
- **Tool Library**: Stores cutters, holders, feeds, speeds, coolant, materials, and vendor tool data.
- **Template Library**: Saves reusable operation settings for consistent machining strategies.
- **NC Program**: Groups operations for post processing with machine, post, work offset, and output settings.
- **Post Process**: Generates machine-specific NC code from selected setups or operations.
- **Machine Library**: Stores machine kinematics, axis limits, capabilities, and simulation models.
- **Simulate**: Animates toolpaths, stock removal, collisions, holder clearance, and machine motion.
- **Setup Sheet**: Creates shop documentation with tools, operations, offsets, stock, and notes.
- **Manual NC**: Adds machine instructions such as stops, comments, optional stops, or custom codes.
- **Rest Machining**: Limits toolpaths to material left by previous tools or operations.

### Milling2 D

- **Face**: Machines the top of stock or part faces flat using facing passes.
- **2D Adaptive Clearing**: Uses constant-engagement roughing to clear pockets or profiles efficiently in 2D regions.
- **2D Pocket**: Clears closed pockets with contour-style stepovers and optional finishing passes.
- **2D Contour**: Machines open or closed profiles at selected depths for side-wall finishing or cutout operations.
- **Bore**: Machines circular holes using helical or spiral motion with milling cutters.
- **Circular**: Machines circular pockets, bosses, or holes with circular tool motion.
- **Thread Milling**: Mills internal or external threads using thread mill tools and pitch settings.
- **Slot**: Machines slot geometry using centerline or selected slot boundaries.
- **Trace**: Follows selected sketch curves or edges for engraving, chamfering, or curve-driven cuts.
- **Engrave**: Cuts text or sketch curves with V-bit or engraving-style tool compensation.
- **Chamfer**: Creates chamfers or deburrs edges with chamfer mills or spot drills.
- **Drill**: Creates drilling cycles from selected holes, points, or diameter ranges.
- **Spot Drill**: Centers holes before drilling or creates small chamfers at hole mouths.
- **Counterbore**: Machines flat-bottom counterbores with drilling or milling cycles.
- **Countersink**: Machines conical countersinks for flat-head fasteners.
- **Tapping**: Creates tapping cycles for internal threads using synchronized or floating tapping.
- **Reaming**: Creates reaming cycles for accurately sized holes.
- **Deep Drilling**: Uses peck or chip-breaking cycles for deep holes.

### Milling3 D

- **3D Adaptive Clearing**: Roughs complex 3D stock using constant-engagement tool motion and rest machining awareness.
- **Pocket Clearing**: Roughs 3D pockets and enclosed regions with layered clearing passes.
- **Parallel**: Finishes shallow or gently curved surfaces with parallel passes across the model.
- **Contour**: Finishes steep walls by following constant-Z contours around the part.
- **Horizontal**: Targets flat and near-flat areas for efficient planar finishing.
- **Scallop**: Maintains a more consistent scallop height across complex surfaces.
- **Spiral**: Creates spiral finishing paths for round or organic regions.
- **Radial**: Machines with passes radiating from a center point, useful for circular features.
- **Pencil**: Cleans internal corners and valleys where larger finishing tools leave material.
- **Morphed Spiral**: Morphs between boundaries to create smooth continuous finishing paths.
- **Project**: Projects curves or patterns onto model surfaces for engraving or surface-following cuts.
- **Blend**: Blends toolpaths between selected curves or surfaces for controlled finishing.
- **Flow**: Follows surface UV directions for smooth finishing on selected faces.
- **Ramp**: Machines steep or vertical regions with ramping passes that can reduce tool load.
- **Steep and Shallow**: Combines strategies for steep walls and shallow floors in one finishing operation where available.

### Multi Axis

- **Tool Orientation**: Reorients the tool axis for 3+2 machining without changing the model setup.
- **3+2 Machining**: Indexes a multi-axis machine to fixed orientations for positional milling operations.
- **4-Axis Rotary**: Wraps or indexes toolpaths around a rotary axis for cylindrical or indexed parts.
- **Multi-Axis Contour**: Follows selected contours while dynamically controlling tool axis tilt.
- **Swarf**: Uses the side of a tool to machine ruled surfaces with synchronized multi-axis motion.
- **Multi-Axis Flow**: Follows surface flow while controlling lead, lean, and collision avoidance.
- **Rotary Parallel**: Creates parallel-style finishing around a rotary axis.
- **Deburr**: Uses multi-axis motion to break sharp edges automatically where supported.
- **Collision Avoidance**: Tilts the tool or adjusts linking to avoid holder, shaft, and machine collisions.
- **Machine Simulation**: Simulates complete machine kinematics for rotary axes, limits, and collision checks.

### Turning

- **Turning Setup**: Defines spindle axis, chuck, stock, model, and work coordinate settings for lathe operations.
- **Turning Face**: Faces stock or part ends with lathe tooling.
- **Turning Profile Roughing**: Roughs external or internal profiles with controlled stepdowns and stock allowance.
- **Turning Profile Finishing**: Finishes turned profiles to final dimensions and surface quality.
- **Turning Groove**: Cuts external, internal, or face grooves using grooving tools.
- **Turning Part**: Parts off finished components from bar stock.
- **Turning Thread**: Cuts external or internal threads on a lathe using thread cycle settings.
- **Turning Bore**: Machines internal diameters using boring bars.
- **Turning Chamfer**: Adds beveled edges to turned profiles.
- **Turn-Mill**: Combines turning and milling operations on machines that support live tooling and rotary positioning.
- **Secondary Spindle Transfer**: Supports workflows where parts move between main and sub spindles when machine and post support it.

### Additive

- **Additive Setup**: Defines printer, build volume, process type, orientation, and selected bodies for additive manufacturing.
- **Arrange**: Packs and orients parts in a build volume for efficient printing.
- **Orientation Optimization**: Evaluates part orientation for support volume, surface quality, time, and risk.
- **Supports**: Generates support structures for overhangs, islands, and process-specific build requirements.
- **FFF Toolpath**: Slices fused filament fabrication parts into perimeters, infill, supports, and machine instructions.
- **SLA/DLP Setup**: Prepares resin print jobs where supported by the selected machine and process.
- **Powder Bed Fusion Setup**: Prepares metal or polymer powder bed builds where supported by additive capabilities and extensions.
- **Additive Simulation**: Predicts distortion, recoater risk, or build behavior for supported metal additive workflows.
- **Export 3MF**: Exports oriented parts and build data in 3MF format.
- **Export G-Code**: Outputs machine instructions for supported additive printers and posts.

### Probing

- **WCS Probing**: Uses a probe to locate stock or part features and update work offsets.
- **Geometry Probing**: Measures holes, bosses, walls, corners, or surfaces during machining.
- **Surface Inspection**: Compares probed points to the CAD model and reports deviation.
- **Part Alignment**: Uses probing results to align machining to actual part location.
- **Tool Break Detection**: Checks whether a tool is present or broken using a probe or tool setter routine.
- **Probe WCS from Boss**: Finds work offsets from cylindrical boss geometry.
- **Probe WCS from Hole**: Finds work offsets from circular hole geometry.
- **Inspection Report**: Creates tabular and visual reports from inspection measurements and tolerances.

## Drawings

Creates 2D manufacturing drawings from Fusion designs with associative views, dimensions, annotations, tables, title blocks, and export formats.

- **Create Drawing**: Creates a drawing from the design, animation, or selected component using a template, standard, units, and sheet size.
- **Base View**: Places the first drawing view with orientation, scale, style, and representation controls.
- **Projected View**: Creates orthographic or isometric views projected from a parent view.
- **Section View**: Cuts through a view to show internal geometry with hatch and section line controls.
- **Detail View**: Magnifies a selected area in a circular or rectangular boundary.
- **Auxiliary View**: Creates a view perpendicular to an angled edge or face for true-shape documentation.
- **Break View**: Shortens long parts while preserving dimension intent using break symbols.
- **Crop View**: Limits a drawing view to a sketched boundary.
- **Shaded View**: Displays drawing views with shaded model appearance instead of hidden-line-only graphics.
- **Update Views**: Refreshes drawing views after referenced design geometry changes.
- **Dimension**: Creates linear, aligned, angular, radial, diameter, and arc length dimensions.
- **Baseline Dimension**: Creates dimensions from a common datum or starting reference.
- **Chain Dimension**: Creates a sequence of dimensions end to end.
- **Ordinate Dimension**: Creates coordinate-style dimensions from a common origin.
- **Hole and Thread Note**: Annotates modeled holes and threads with size, depth, countersink, counterbore, and thread information.
- **Center Mark**: Adds center marks to circular or arc geometry.
- **Centerline**: Adds centerlines between edges, through cylinders, or across symmetric features.
- **Text**: Adds general drawing notes with formatting and property references.
- **Leader Note**: Adds notes attached to geometry by leader arrows.
- **Surface Texture Symbol**: Documents surface finish requirements where supported by the drawing standard.
- **Feature Control Frame**: Adds GD&T geometric tolerance frames with symbols, datums, and tolerance values.
- **Datum Identifier**: Marks datum features used by GD&T callouts.
- **Datum Target**: Defines target points, lines, or areas for datum establishment.
- **Weld Symbol**: Documents weld type, size, length, pitch, and process notes where supported.
- **Balloon**: Labels components or parts in an assembly view with item numbers.
- **Parts List**: Creates a BOM-style table tied to assembly components and balloon item numbers.
- **Bend Table**: Lists sheet metal bend angles, radii, directions, and related flat pattern data.
- **Revision Table**: Tracks drawing revisions, descriptions, dates, and approvals.
- **Title Block**: Defines or edits the border and title block fields for drawing sheets.
- **Drawing Template**: Stores standards, sheets, title blocks, tables, and settings for reuse.
- **Export PDF**: Exports drawing sheets to PDF for review, release, or printing.
- **Export DWG**: Exports drawing geometry and sheets to DWG for downstream CAD workflows.
- **Export DXF**: Exports drawing or flat pattern geometry to DXF for 2D manufacturing or drafting exchange.
- **Print**: Sends drawing sheets to a printer or system print dialog.

## Electronics schematic, PCB, libraries, and 3D PCB

Creates schematics, PCB layouts, electronic libraries, manufacturing outputs, and bidirectional 3D PCB synchronization with mechanical designs.

### Schematic

- **New Schematic**: Creates a schematic document for logical circuit capture.
- **Add Part**: Places symbols from electronics libraries into the schematic.
- **Net**: Draws electrical connectivity between pins without necessarily creating visible wire crossings everywhere.
- **Wire**: Draws schematic wire geometry and visible connections.
- **Net Label**: Names nets so connections can be made and read clearly across a sheet.
- **Bus**: Groups related nets into a bus for cleaner schematic organization.
- **Junction**: Marks intentional electrical connection points where wires meet.
- **Power Symbol**: Places named supply or ground symbols tied to global nets.
- **Invoke Gate**: Places additional gates or power pins from multi-gate devices.
- **Name**: Renames nets, parts, or other schematic objects.
- **Value**: Sets displayed component values such as resistance, capacitance, or part variant.
- **Electrical Rule Check**: Checks schematic connectivity, unconnected pins, conflicting directions, and rule violations.
- **SPICE Simulation**: Runs circuit simulation for supported components and models where available.
- **Generate Board**: Creates or updates the PCB layout from the schematic connectivity.

### Pcb

- **Board Outline**: Defines the PCB shape manually or from mechanical geometry.
- **Place Component**: Positions footprints on the board while preserving schematic connectivity.
- **Move**: Moves parts, vias, traces, text, and board objects in the PCB editor.
- **Route**: Manually routes copper traces between connected pads and vias.
- **Differential Pair Routing**: Routes paired signals with spacing and length behavior for high-speed nets.
- **Length Tuning**: Adds serpentine tuning to meet target trace length or matched group requirements.
- **Via**: Places plated through or layer-transition vias according to design rules.
- **Polygon Pour**: Creates copper pours for ground, power, shielding, or thermal spreading.
- **Ripup**: Removes routed traces and returns connections to airwires.
- **Autorouter**: Automatically routes selected or whole-board connections when available and configured.
- **Design Rule Check**: Checks clearances, widths, drills, annular rings, masks, and board rule violations.
- **Layer Stack Manager**: Defines copper, dielectric, solder mask, and mechanical layer stackup.
- **CAM Processor**: Generates manufacturing outputs such as Gerber, drill, assembly, and fabrication files.
- **Pick and Place**: Exports component placement coordinates for assembly equipment.
- **Board Statistics**: Reports board size, components, holes, nets, and other layout metrics.

### Libraries

- **Library Manager**: Finds, enables, updates, and manages electronics libraries.
- **Create Symbol**: Defines schematic symbol graphics, pins, names, and electrical pin types.
- **Create Footprint**: Defines PCB pad geometry, silkscreen, courtyard, assembly, and package outline data.
- **Create Device**: Maps symbols to footprints and defines pin-to-pad connections.
- **Package Generator**: Creates standardized footprints and 3D packages from dimensional package inputs where available.
- **Assign 3D Model**: Associates a 3D package model with an electronics device for 3D PCB visualization.
- **Managed Library**: Stores controlled library content in cloud-managed form so teams can share and update parts.
- **Library Update**: Updates placed parts when library symbols, footprints, devices, or packages change.

### Three D Pcb

- **Push to 3D PCB**: Updates the 3D PCB model from schematic and PCB layout changes.
- **Pull from 3D PCB**: Brings mechanical board outline, component placement, or enclosure-driven changes back into electronics.
- **Associate Mechanical Model**: Links the PCB to a mechanical design for enclosure and connector coordination.
- **Board Shape from Sketch**: Uses mechanical sketch or body edges to define the PCB outline.
- **3D Component Placement**: Displays component height and package models for clearance review.
- **Enclosure Clearance**: Checks board and component fit against mechanical housings and keep-out volumes.
- **MCAD-ECAD Sync**: Maintains bidirectional collaboration between mechanical design and electronics layout.
- **Export STEP PCB**: Exports the board and components as STEP for external mechanical workflows.

## Manage and Utilities

Cross-workspace management and utility commands handle parameters, document settings, automation, diagnostics, add-ins, extensions, and shared resources.

- **Document Settings**: Controls document-level units, precision, active sheet metal rule, and other design-wide settings.
- **Change Parameters**: Edits named user parameters, model parameters, expressions, units, and comments used by sketches and features.
- **Material Library**: Browses, favorites, and manages physical materials for mass properties, simulation, and manufacturing context.
- **Appearance Library**: Browses and manages visual appearances, colors, textures, and finish assignments.
- **Scripts and Add-Ins**: Runs automation scripts and manages add-ins that extend Fusion commands, panels, and workflows.
- **Text Commands**: Provides a command-line style interface for diagnostics, hidden utilities, and support workflows.
- **Extension Manager**: Shows available extensions, trials, active entitlements, token access, and advanced capability descriptions.
- **Job Status**: Shows cloud translation, rendering, generative design, simulation, and other background job progress.
- **Service Utility**: Provides support tools for resetting local cache, gathering logs, and diagnosing installation or sign-in issues.
- **Diagnostic Log Files**: Collects local logs for troubleshooting crashes, translation failures, graphics issues, or cloud connectivity problems.
- **Reset UI Layout**: Restores default panel, toolbar, and browser layout when the interface has been heavily customized.
- **Keyboard Shortcuts**: Reviews or customizes shortcuts for common commands, navigation, and workspace actions.
- **Preferences**: Opens global settings for theme, units, navigation, graphics, cloud, preview features, electronics, and manufacturing defaults.
- **Update External References**: Refreshes linked components to newer saved versions when the assembly references older data.
- **Resolve Missing References**: Helps locate or repair broken links to external components, drawings, or inserted design data.
- **Purge Unused Resources**: Removes unused appearances, materials, or cached resources where supported to simplify the document.

## Data panel, hubs, versions, and collaboration

Fusion stores designs in cloud projects and exposes collaboration, versioning, sharing, review, and administrative workflows through the Data Panel and browser.

- **Data Panel**: Shows hubs, projects, folders, recent files, samples, uploads, and design thumbnails inside Fusion.
- **Hub**: Represents a team or personal cloud workspace that owns projects, members, roles, and data.
- **Project**: Groups related designs, drawings, CAM files, electronics data, and collaborators.
- **Folder**: Organizes project data and controls where new designs and uploads are stored.
- **Upload**: Uploads CAD files, drawings, archives, meshes, and electronics data for translation or storage.
- **Open**: Opens a cloud design and resolves referenced external components when permissions allow.
- **Save**: Creates a new cloud version with description metadata and updated references.
- **Version History**: Displays saved versions, timestamps, authors, and descriptions for a design.
- **Milestone**: Marks important versions for release, review, or project checkpoints.
- **Promote Version**: Creates a new latest version from an older version when rollback is needed.
- **Share Link**: Creates a browser-accessible view or download link according to project permissions.
- **Comments**: Adds design-specific conversation and markup for collaborators.
- **Markup**: Captures visual notes in browser or review contexts for design feedback.
- **Copy**: Duplicates cloud designs or folders when permissions and references allow.
- **Move**: Moves designs between folders or projects while respecting references and permissions.
- **Rename**: Changes file, component, body, or folder names to maintain readable data structure.
- **External References**: Tracks linked components and warns when referenced versions are out of date.
- **Get Latest**: Updates linked components to the latest saved version.
- **Choose Version**: Pins a referenced component to a specific version when latest is not desired.
- **Offline Cache**: Keeps recently opened designs available when network access is limited.
- **Web Viewer**: Displays Fusion designs in a browser for review, measurement, sectioning, and comments.
- **Roles and Permissions**: Controls who can view, edit, download, invite, or administer project data.
- **Desktop Connector**: Exposes cloud project files to desktop file workflows where configured.
- **Fusion Team**: Provides cloud project administration, viewing, sharing, and collaboration services for Fusion data.

## Preferences

Fusion preferences control theme, units, navigation, graphics, cloud behavior, preview features, and workspace-specific defaults. The theme entries include Light Gray, Dark Blue, Classic, and Match OS as requested.

- **Theme - Light Gray**: Uses Fusion's light interface with pale app bars, white panels, gray canvas, dark text, and Autodesk blue accents.
- **Theme - Dark Blue**: Uses a darker blue-gray interface suited to low-light environments and high canvas contrast.
- **Theme - Classic**: Uses the legacy-style Fusion visual theme for users who prefer older contrast and chrome behavior.
- **Theme - Match OS**: Follows the operating system appearance when Fusion supports OS-based light or dark switching.
- **Default Units**: Sets default design, manufacture, electronics, and drawing units such as mm, cm, m, inch, or degree.
- **Default Modeling Orientation**: Controls whether new designs use Y-up or Z-up orientation.
- **Pan, Zoom, Orbit Shortcuts**: Chooses navigation presets that can match Fusion, Alias, Inventor, SolidWorks, or other CAD habits.
- **Orbit Type**: Controls constrained, free, or turntable-style orbit behavior.
- **Reverse Zoom Direction**: Changes scroll wheel or trackpad zoom direction to match user preference.
- **Graphics Driver**: Controls graphics API and display options where supported for stability and performance.
- **Display Quality**: Balances tessellation quality, anti-aliasing, and performance for model display.
- **Automatic Version on Close**: Controls save behavior and prompts when closing modified cloud designs.
- **Design History Default**: Controls whether new designs capture parametric history by default.
- **Preview Features**: Enables Autodesk preview functionality before it becomes generally available.
- **Manufacture Defaults**: Sets CAM defaults for templates, posts, tool libraries, and simulation behavior.
- **Electronics Defaults**: Sets schematic, PCB, library, and rule preferences.
- **Cloud Credits and Tokens**: Displays or controls cloud solve and render entitlement behavior where applicable.
- **API and Scripts**: Controls script folders, add-ins, and developer-related preferences.
- **Language**: Sets user interface language where installed and supported.
- **Accessibility and Selection**: Adjusts selection, highlighting, command prompts, and interface behavior to suit the user.

## File formats

Fusion imports and exports a mix of native cloud archives, neutral B-rep CAD, mesh, drawing, manufacturing, electronics, image, and documentation formats. Translator availability can vary by entitlement and platform.

### Import formats

- **F3D**: Native single Fusion design archive.
- **F3Z**: Fusion distributed archive containing a design and referenced files.
- **STEP/STP**: Neutral B-rep CAD exchange format widely used for solid assemblies and parts.
- **IGES/IGS**: Older neutral CAD format often used for surfaces and wireframe data.
- **SAT**: ACIS solid modeling exchange format.
- **SMT**: Autodesk ShapeManager format used by Autodesk mechanical products.
- **Parasolid X_T/X_B**: Parasolid text or binary B-rep exchange format.
- **SolidWorks SLDPRT/SLDASM**: Imports SolidWorks parts and assemblies through supported translation.
- **Inventor IPT/IAM**: Imports Autodesk Inventor part and assembly data.
- **CATIA V5**: Imports CATIA part and product data when translator support is available.
- **Creo/ProENGINEER**: Imports Creo part and assembly data when translator support is available.
- **Siemens NX**: Imports NX part and assembly data when translator support is available.
- **Rhino 3DM**: Imports Rhino surface, solid, and curve data.
- **SketchUp SKP**: Imports SketchUp mesh or surface-style model data where supported.
- **STL**: Imports triangulated mesh geometry for printing, scan, or reference workflows.
- **OBJ**: Imports mesh geometry and may include material references.
- **3MF**: Imports additive manufacturing mesh data with richer metadata than STL.
- **DXF**: Imports 2D curves for sketches, drawings, flat patterns, and CAM profiles.
- **DWG**: Imports Autodesk drawing geometry and 2D CAD references.
- **SVG**: Imports vector artwork into sketches.
- **EAGLE SCH/BRD**: Imports or opens electronics schematic and board data from Autodesk EAGLE-style workflows.
- **Image Files**: Imports raster images such as PNG or JPEG as canvases or decals.

### Export formats

- **F3D**: Exports a native Fusion design archive.
- **F3Z**: Exports a distributed Fusion archive with references.
- **STEP/STP**: Exports B-rep solids and assemblies for neutral CAD exchange.
- **IGES/IGS**: Exports surfaces and wireframe data for legacy CAD exchange.
- **SAT**: Exports ACIS-style solid geometry.
- **SMT**: Exports ShapeManager geometry for Autodesk workflows.
- **STL**: Exports tessellated mesh geometry for 3D printing and mesh workflows.
- **OBJ**: Exports mesh geometry for visualization and DCC workflows.
- **3MF**: Exports additive manufacturing mesh data with units and metadata.
- **DXF**: Exports sketches, faces, flat patterns, or drawings as 2D exchange geometry.
- **DWG**: Exports drawing sheets or 2D geometry for AutoCAD-style workflows.
- **PDF**: Exports drawings, reports, or documentation for review and release.
- **CSV**: Exports tabular data such as parameters, inspection points, or BOM-like information where supported.
- **NC/G-Code**: Exports post-processed manufacturing programs for CNC machines.
- **Setup Sheet HTML/PDF**: Exports manufacturing setup documentation for the shop floor.
- **Gerber**: Exports PCB fabrication artwork layers.
- **Excellon Drill**: Exports PCB drill data for fabrication.
- **ODB++**: Exports richer PCB fabrication data where supported.
- **IPC-2581**: Exports PCB fabrication and assembly data where supported.
- **BOM**: Exports bill of materials data from drawings, assemblies, or electronics workflows.
- **Pick and Place**: Exports PCB component placement coordinates for assembly.
- **MP4**: Exports animations or motion presentations as video.
- **PNG/JPEG/TIFF**: Exports renderings, screenshots, or image captures.

## Extensions

Optional Fusion extensions unlock advanced workflows depending on subscription, trial, token, and regional availability.

- **Fusion Design Extension**: Adds advanced design productivity, automation, and feature capabilities when available for the user's entitlement.
- **Fusion Manufacturing Extension**: Adds advanced machining strategies, automation, inspection, and multi-axis manufacturing capabilities.
- **Fusion Simulation Extension**: Adds expanded simulation and generative design solve capability beyond base study access.
- **Fusion Signal Integrity Extension**: Adds high-speed electronics signal integrity analysis and related PCB validation capabilities.
- **Fusion Manage Extension**: Adds process, change, and product data management workflows connected to Fusion data where available.
- **Fusion Nesting and Fabrication Extension**: Adds nesting and fabrication preparation workflows for sheet cutting and manufacturing.
- **Fusion Additive Build Extension**: Adds advanced additive build preparation and metal additive workflows where available.
- **Fusion Machining Extension**: Adds advanced CAM strategies and automation in environments where Autodesk presents machining capability as an extension.
- **Access by Tokens**: Allows some cloud or extension capabilities to be consumed with Autodesk tokens instead of a long-term extension subscription.
- **Extension Manager**: Shows available extensions, trials, active entitlements, and capability details from within Fusion.

## Fusion UI chrome regions and light gray theme

Approximate Fusion light mode palette: app bar #f3f3f3, panels #ffffff, canvas #e8e8e8 or gradient #eeeeee to #d9d9d9, accent #0696d7.

- **Application Bar**: Top strip with Data Panel toggle, file name, save status, undo/redo, job status, notifications, help, and account access. Layout notes: Full width at the top; approximate color #f3f3f3 with subtle bottom border #d0d0d0.
- **Workspace Switcher**: Dropdown or switcher for Design, Generative Design, Render, Animation, Simulation, Manufacture, Drawing, and Electronics. Layout notes: Upper left below or within the app bar; neutral gray control with Autodesk blue active focus.
- **Toolbar and Tabs**: Contextual ribbon with tabs such as Solid, Surface, Mesh, Sheet Metal, Form, Assemble, Construct, Inspect, Insert, Select, and utilities. Layout notes: Horizontal band under the app bar; white to light gray panels with grouped command buttons.
- **Browser**: Left model tree listing document settings, named views, origin, components, bodies, sketches, construction, joints, canvases, and analyses. Layout notes: Docked left panel; #ffffff background, #f7f7f7 headers, gray separators, blue selection highlight.
- **Data Panel**: Slide-out cloud data browser for hubs, projects, recent files, folders, uploads, and samples. Layout notes: Optional far-left overlay or dock; white cards on light gray chrome with thumbnail grid/list content.
- **Canvas**: Central modeling viewport for sketches, bodies, assemblies, rendering previews, simulation results, CAM stock, or drawings. Layout notes: Largest central region; light gray #e8e8e8 or soft gray gradient with grid, origin axes, and selection colors.
- **ViewCube and Navigation Bar**: Orientation cube plus orbit, pan, zoom, fit, display settings, visual style, grid, and camera controls. Layout notes: ViewCube floats upper right of canvas; navigation bar floats along lower canvas edge with translucent light controls.
- **Command Dialog and Marking Menu**: Floating panels for active command inputs, mini-toolbars, right-click marking menu, and contextual selection prompts. Layout notes: Dialogs float over canvas or dock right; white panels, blue primary OK buttons, gray secondary controls.
- **Timeline and Status Area**: Bottom feature history with ordered operations, playback-like markers, warnings, compute status, comments, and selection prompts. Layout notes: Full width along bottom; #f3f3f3 track with small feature tiles, warning icons, and blue active selection.

## Implementation note for the web app

The matching ES module exports `FUSION_FEATURES` for catalog content and `FUSION_UI_CHROME` for the nine-region light gray UI layout model. The markdown was generated from the same objects to keep terminology and counts aligned.
