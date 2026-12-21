
import { useEffect, useState } from "react";
import {
  getProjects,
  getBOQs,
  createBOQ,
  getMaterialRates,
  generateSmartBOQ,
  generateSteelBBS,
  generateConcreteMix,
} from "../services/api";

const emptyItem = {
  itemName: "",
  phase: "grey_structure",
  category: "Material",
  unit: "Bag",
  quantity: "",
  rate: "",
  rateSource: "manual",
  linkedRateId: "",
};

const phaseNames = {
  approvals_earthwork: "Approvals & Earthwork",
  grey_structure: "Grey Structure",
  concealed_mep: "Concealed MEP",
  turnkey_finishing: "Turnkey Finishing",
};

function BOQManagement() {
  const [projects, setProjects] = useState([]);
  const [boqs, setBOQs] = useState([]);
  const [projectId, setProjectId] = useState("");
  const [quality, setQuality] = useState("Standard");
  const [materialRates, setMaterialRates] = useState([]);
  const [items, setItems] = useState([{ ...emptyItem }]);

  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [ratesLoading, setRatesLoading] = useState(false);
  const [refreshingRates, setRefreshingRates] = useState(false);

  const [generatedInfo, setGeneratedInfo] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Steel BBS states
  const [steelBars, setSteelBars] = useState([
    { diameter: "8", quantity: "", length: "" },
  ]);
  const [steelResult, setSteelResult] = useState(null);
  const [steelLoading, setSteelLoading] = useState(false);

  // Concrete Mix states
  const [concreteVolume, setConcreteVolume] = useState("");
  const [mixRatio, setMixRatio] = useState("1:2:4");
  const [concreteResult, setConcreteResult] = useState(null);
  const [concreteLoading, setConcreteLoading] = useState(false);

  const selectedProject = projects.find(
    (project) => project._id === projectId
  );

  const selectedCity = selectedProject?.city || "";

  const loadData = async () => {
    try {
      const [projectData, boqData] = await Promise.all([
        getProjects(),
        getBOQs(),
      ]);

      setProjects(projectData.projects || []);
      setBOQs(boqData.boqs || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Fetch rates for selected city and quality
  const fetchMaterialRates = async (showRefresh = false) => {
    if (!selectedCity) {
      setMaterialRates([]);
      return;
    }

    if (showRefresh) {
      setRefreshingRates(true);
    } else {
      setRatesLoading(true);
    }

    setError("");

    try {
      const data = await getMaterialRates({
        city: selectedCity,
        quality,
      });

      setMaterialRates(data.rates || []);

      if (showRefresh) {
        setMessage("Material rates refreshed successfully!");
      }
    } catch (err) {
      setMaterialRates([]);
      setError(err.message);
    } finally {
      setRatesLoading(false);
      setRefreshingRates(false);
    }
  };

  useEffect(() => {
    fetchMaterialRates();
  }, [selectedCity, quality]);

  // Update only BOQ items linked to saved material rates.
  // Manually entered or edited rates are never overwritten.
  useEffect(() => {
    if (!materialRates.length) return;

    setItems((previousItems) =>
      previousItems.map((item) => {
        if (item.rateSource !== "saved") {
          return item;
        }

        const matchedRate =
          materialRates.find(
            (rate) => rate._id === item.linkedRateId
          ) ||
          materialRates.find(
            (rate) =>
              rate.itemName.toLowerCase() ===
                item.itemName.toLowerCase() &&
              rate.unit === item.unit
          );

        if (!matchedRate) {
          return item;
        }

        return {
          ...item,
          rate: String(matchedRate.rate),
          linkedRateId: matchedRate._id,
        };
      })
    );
  }, [materialRates]);

  const handleProjectChange = (value) => {
    setProjectId(value);
    setItems([{ ...emptyItem }]);
    setGeneratedInfo(null);
    setSteelResult(null);
    setConcreteResult(null);
    setMaterialRates([]);
    setMessage("");
    setError("");
  };

  const handleItemChange = (index, field, value) => {
    setItems((previousItems) =>
      previousItems.map((item, i) => {
        if (i !== index) return item;

        const updatedItem = {
          ...item,
          [field]: value,
        };

        // Editing item identity or rate makes it manually managed.
        if (
          field === "rate" ||
          field === "itemName" ||
          field === "unit"
        ) {
          updatedItem.rateSource = "manual";
          updatedItem.linkedRateId = "";
        }

        return updatedItem;
      })
    );
  };

  const handleRateSelection = (index, rateId) => {
    const selectedRate = materialRates.find(
      (rate) => rate._id === rateId
    );

    if (!selectedRate) {
      setItems((previousItems) =>
        previousItems.map((item, i) =>
          i === index
            ? {
                ...item,
                itemName: "",
                rate: "",
                rateSource: "manual",
                linkedRateId: "",
              }
            : item
        )
      );
      return;
    }

    setItems((previousItems) =>
      previousItems.map((item, i) =>
        i === index
          ? {
              ...item,
              itemName: selectedRate.itemName,
              category: selectedRate.category,
              unit: selectedRate.unit,
              rate: String(selectedRate.rate),
              rateSource: "saved",
              linkedRateId: selectedRate._id,
            }
          : item
      )
    );
  };

  const addItem = () => {
    setItems((previousItems) => [
      ...previousItems,
      { ...emptyItem },
    ]);
  };

  const removeItem = (index) => {
    if (items.length === 1) return;

    setItems((previousItems) =>
      previousItems.filter((_, i) => i !== index)
    );
  };

  const totalAmount = items.reduce(
    (total, item) =>
      total +
      Number(item.quantity || 0) * Number(item.rate || 0),
    0
  );

  const formatCurrency = (amount) =>
    `PKR ${Number(amount || 0).toLocaleString("en-PK", {
      maximumFractionDigits: 2,
    })}`;

  // Generate Smart BOQ
  const handleGenerateSmartBOQ = async () => {
    setMessage("");
    setError("");

    if (!projectId) {
      setError("Please select a project first.");
      return;
    }

    if (ratesLoading) {
      setError("Please wait until material rates finish loading.");
      return;
    }

    setGenerating(true);

    try {
      const response = await generateSmartBOQ(projectId);
      const smartData = response.smartBOQ;

      if (!smartData || !Array.isArray(smartData.items)) {
        throw new Error("Invalid Smart BOQ response.");
      }

      const generatedItems = smartData.items.map((item) => {
        const matchedRate = materialRates.find(
          (rate) =>
            rate.itemName.toLowerCase() ===
              item.itemName.toLowerCase() &&
            rate.unit === item.unit
        );

        return {
          itemName: item.itemName,
          phase: item.phase,
          category: item.category,
          unit: item.unit,
          quantity: String(item.quantity),
          rate: matchedRate ? String(matchedRate.rate) : "0",
          rateSource: matchedRate ? "saved" : "manual",
          linkedRateId: matchedRate ? matchedRate._id : "",
        };
      });

      setItems(generatedItems);

      setGeneratedInfo({
        finishTier:
          smartData.finishTier ||
          selectedProject?.finishTier ||
          "Standard Turnkey",
        coveredArea: smartData.coveredArea,
        floorCount: smartData.floorCount,
        wastageBuffer: smartData.wastageBuffer,
        totalItems: generatedItems.length,
        phaseSummary: smartData.phaseSummary || [],
        note: smartData.note,
      });

      setMessage(
        `${generatedItems.length} Smart BOQ items generated successfully!`
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  // Steel BBS handlers
  const handleSteelBarChange = (index, field, value) => {
    setSteelBars((previous) =>
      previous.map((bar, i) =>
        i === index ? { ...bar, [field]: value } : bar
      )
    );
  };

  const addSteelBar = () => {
    setSteelBars((previous) => [
      ...previous,
      { diameter: "8", quantity: "", length: "" },
    ]);
  };

  const removeSteelBar = (index) => {
    if (steelBars.length === 1) return;

    setSteelBars((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  const handleSteelCalculation = async () => {
    setError("");
    setMessage("");
    setSteelResult(null);

    if (!projectId) {
      setError("Select a project before calculating Steel BBS.");
      return;
    }

    const validBars = steelBars.every(
      (bar) =>
        Number(bar.quantity) > 0 &&
        Number.isInteger(Number(bar.quantity)) &&
        Number(bar.length) > 0 &&
        [8, 10, 12, 16].includes(Number(bar.diameter))
    );

    if (!validBars) {
      setError(
        "Enter valid diameter, positive bar quantity and bar length for every steel entry."
      );
      return;
    }

    setSteelLoading(true);

    try {
      const response = await generateSteelBBS(
        projectId,
        steelBars.map((bar) => ({
          diameter: Number(bar.diameter),
          quantity: Number(bar.quantity),
          length: Number(bar.length),
        }))
      );

      setSteelResult(response.steelBBS);
      setMessage("Steel BBS calculated successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSteelLoading(false);
    }
  };

  // Concrete Mix handler
  const handleConcreteCalculation = async () => {
    setError("");
    setMessage("");
    setConcreteResult(null);

    if (!projectId) {
      setError("Select a project before calculating concrete mix.");
      return;
    }

    if (!concreteVolume || Number(concreteVolume) <= 0) {
      setError("Enter a valid concrete volume in CFT.");
      return;
    }

    setConcreteLoading(true);

    try {
      const response = await generateConcreteMix(
        projectId,
        Number(concreteVolume),
        mixRatio
      );

      setConcreteResult(response.concreteMix);
      setMessage("Concrete mix calculated successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setConcreteLoading(false);
    }
  };

  // Save BOQ
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!projectId) {
      setError("Please select a project.");
      return;
    }

    const validItems = items.every(
      (item) =>
        item.itemName.trim() &&
        item.unit.trim() &&
        item.quantity !== "" &&
        item.rate !== "" &&
        Number.isFinite(Number(item.quantity)) &&
        Number.isFinite(Number(item.rate)) &&
        Number(item.quantity) >= 0 &&
        Number(item.rate) >= 0
    );

    if (!validItems) {
      setError("Please enter valid details for all BOQ items.");
      return;
    }

    setLoading(true);

    try {
      await createBOQ({
        projectId,
        items: items.map((item) => ({
          itemName: item.itemName,
          phase: item.phase,
          category: item.category,
          unit: item.unit,
          quantity: Number(item.quantity),
          rate: Number(item.rate),
          amount: Number(
            (
              Number(item.quantity) * Number(item.rate)
            ).toFixed(2)
          ),
        })),
      });

      setMessage("BOQ created successfully!");

      setItems([{ ...emptyItem }]);
      setProjectId("");
      setQuality("Standard");
      setGeneratedInfo(null);
      setSteelResult(null);
      setConcreteResult(null);

      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="boq-management">
      <div className="section-heading">
        <div>
          <h2>BOQ Management</h2>
          <p>
            Create and manage your project Bill of Quantities.
          </p>
        </div>
      </div>

      {message && <p className="boq-success">{message}</p>}
      {error && <p className="boq-error">{error}</p>}

      <form onSubmit={handleSubmit} className="boq-form">
        <h3>Create New BOQ</h3>

        <label>Select Project</label>
        <select
          value={projectId}
          onChange={(e) => handleProjectChange(e.target.value)}
          required
        >
          <option value="">Choose a project</option>
          {projects.map((project) => (
            <option key={project._id} value={project._id}>
              {project.projectName} — {project.city}
            </option>
          ))}
        </select>

        {selectedProject && (
          <>
            <p>
              Project City: <strong>{selectedCity}</strong>
            </p>

            <p>
              Total Covered Area:{" "}
              <strong>{selectedProject.coveredArea || 0} SFT</strong>
            </p>

            <p>
              Floors: <strong>{selectedProject.floorCount || 1}</strong>
            </p>

            <p>
              Project Finish Tier:{" "}
              <strong>
                {selectedProject.finishTier || "Standard Turnkey"}
              </strong>
            </p>

            <label>Material Quality</label>
            <select
              value={quality}
              onChange={(e) => setQuality(e.target.value)}
            >
              <option value="Economy">Economy</option>
              <option value="Standard">Standard</option>
              <option value="Premium">Premium</option>
              <option value="Luxury">Luxury</option>
            </select>

            <div className="boq-smart-generator">
              <p>
                Available saved rates:{" "}
                <strong>
                  {ratesLoading ? "Loading..." : materialRates.length}
                </strong>
              </p>

              <button
                type="button"
                className="view-btn"
                onClick={() => fetchMaterialRates(true)}
                disabled={ratesLoading || refreshingRates}
              >
                {refreshingRates
                  ? "Refreshing Rates..."
                  : "Refresh Saved Rates"}
              </button>

              {!ratesLoading && materialRates.length === 0 && (
                <p className="boq-error">
                  No saved rates found for this city and quality.
                  You can still enter rates manually.
                </p>
              )}
            </div>

            <div className="boq-smart-generator">
              <h3>Smart 4-Phase BOQ Generator</h3>
              <p>
                Generate up to 32 preliminary construction item
                estimates based on your project finish tier and
                configuration.
              </p>

              <button
                type="button"
                className="view-btn"
                onClick={handleGenerateSmartBOQ}
                disabled={generating || ratesLoading}
              >
                {generating
                  ? "Generating Smart BOQ..."
                  : "Generate Smart BOQ"}
              </button>
            </div>

            {/* STEEL BBS CALCULATOR */}
            <div className="boq-smart-generator">
              <h3>Steel Bar Bending Schedule (BBS)</h3>
              <p>
                Calculate theoretical steel weight for 8mm, 10mm,
                12mm and 16mm bars. Enter actual details from
                structural drawings.
              </p>

              {steelBars.map((bar, index) => (
                <div className="boq-item" key={index}>
                  <h4>Steel Entry {index + 1}</h4>

                  <label>Bar Diameter</label>
                  <select
                    value={bar.diameter}
                    onChange={(e) =>
                      handleSteelBarChange(index, "diameter", e.target.value)
                    }
                  >
                    <option value="8">8 mm</option>
                    <option value="10">10 mm</option>
                    <option value="12">12 mm</option>
                    <option value="16">16 mm</option>
                  </select>

                  <label>Number of Bars</label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={bar.quantity}
                    placeholder="e.g. 20"
                    onChange={(e) =>
                      handleSteelBarChange(index, "quantity", e.target.value)
                    }
                  />

                  <label>Length of Each Bar (Meters)</label>
                  <input
                    type="number"
                    min="0.01"
                    step="any"
                    value={bar.length}
                    placeholder="e.g. 12"
                    onChange={(e) =>
                      handleSteelBarChange(index, "length", e.target.value)
                    }
                  />

                  <button
                    type="button"
                    className="delete-btn"
                    onClick={() => removeSteelBar(index)}
                    disabled={steelBars.length === 1}
                  >
                    Remove Steel Entry
                  </button>
                </div>
              ))}

              <button type="button" className="view-btn" onClick={addSteelBar}>
                + Add Steel Entry
              </button>

              <button
                type="button"
                className="view-btn"
                onClick={handleSteelCalculation}
                disabled={steelLoading}
              >
                {steelLoading ? "Calculating..." : "Calculate Steel BBS"}
              </button>

              {steelResult && (
                <div className="boq-smart-summary">
                  <h4>Steel BBS Results</h4>

                  {steelResult.bars.map((bar, index) => (
                    <div className="boq-phase-row" key={index}>
                      <span>
                        {bar.diameter} mm — {bar.quantity} bars
                      </span>
                      <strong>{bar.totalWeightKg} Kg</strong>
                    </div>
                  ))}

                  <h3>
                    Total Steel Weight: {steelResult.totalWeightKg} Kg
                  </h3>

                  <p className="boq-estimate-note">{steelResult.note}</p>
                </div>
              )}
            </div>

            {/* CONCRETE MIX CALCULATOR */}
            <div className="boq-smart-generator">
              <h3>Concrete Mix Volume Calculator</h3>
              <p>
                Calculate approximate cement, sand and crush
                requirements for your selected concrete volume.
              </p>

              <label>Wet Concrete Volume (CFT)</label>
              <input
                type="number"
                min="0.01"
                step="any"
                value={concreteVolume}
                placeholder="Enter concrete volume in CFT"
                onChange={(e) => {
                  setConcreteVolume(e.target.value);
                  setConcreteResult(null);
                }}
              />

              <label>Concrete Mix Ratio</label>
              <select
                value={mixRatio}
                onChange={(e) => {
                  setMixRatio(e.target.value);
                  setConcreteResult(null);
                }}
              >
                <option value="1:4:8">1:4:8</option>
                <option value="1:2:4">1:2:4</option>
                <option value="1:1.5:3">1:1.5:3</option>
              </select>

              <button
                type="button"
                className="view-btn"
                onClick={handleConcreteCalculation}
                disabled={concreteLoading}
              >
                {concreteLoading
                  ? "Calculating..."
                  : "Calculate Concrete Mix"}
              </button>

              {concreteResult && (
                <div className="boq-smart-summary">
                  <h4>Concrete Mix Results</h4>

                  <p>
                    Wet Volume:{" "}
                    <strong>{concreteResult.wetVolumeCft} CFT</strong>
                  </p>

                  <p>
                    Dry Volume:{" "}
                    <strong>{concreteResult.dryVolumeCft} CFT</strong>
                  </p>

                  <p>
                    Mix Ratio: <strong>{concreteResult.mixRatio}</strong>
                  </p>

                  <div className="boq-phase-row">
                    <span>Cement</span>
                    <strong>{concreteResult.cementBags} Bags</strong>
                  </div>

                  <div className="boq-phase-row">
                    <span>Sand</span>
                    <strong>{concreteResult.sandCft} CFT</strong>
                  </div>

                  <div className="boq-phase-row">
                    <span>Crush</span>
                    <strong>{concreteResult.crushCft} CFT</strong>
                  </div>

                  <p className="boq-estimate-note">
                    {concreteResult.note}
                  </p>
                </div>
              )}
            </div>
          </>
        )}

        {generatedInfo && (
          <div className="boq-smart-summary">
            <h3>Generated BOQ Summary</h3>

            <p>
              Finish Tier: <strong>{generatedInfo.finishTier}</strong>
            </p>

            <p>
              Covered Area: <strong>{generatedInfo.coveredArea} SFT</strong>
            </p>

            <p>
              Floor Count: <strong>{generatedInfo.floorCount}</strong>
            </p>

            <p>
              Wastage Buffer: <strong>{generatedInfo.wastageBuffer}%</strong>
            </p>

            <p>
              Generated Items: <strong>{generatedInfo.totalItems}</strong>
            </p>

            <h4>Phase Summary</h4>

            {generatedInfo.phaseSummary.map((phase) => (
              <div className="boq-phase-row" key={phase.phase}>
                <span>{phaseNames[phase.phase] || phase.phase}</span>
                <strong>{phase.itemCount} Items</strong>
              </div>
            ))}

            <p className="boq-estimate-note">{generatedInfo.note}</p>
          </div>
        )}

        <h3>BOQ Items</h3>

        {items.map((item, index) => (
          <div className="boq-item" key={index}>
            <h4>Item {index + 1}</h4>

            <label>Construction Phase</label>
            <select
              value={item.phase}
              onChange={(e) =>
                handleItemChange(index, "phase", e.target.value)
              }
            >
              {Object.entries(phaseNames).map(([key, name]) => (
                <option key={key} value={key}>
                  {name}
                </option>
              ))}
            </select>

            <label>Select Item from Material Rates</label>
            <select
              value={item.linkedRateId || ""}
              onChange={(e) => handleRateSelection(index, e.target.value)}
            >
              <option value="">Choose a saved rate (optional)</option>

              {materialRates.map((rate) => (
                <option key={rate._id} value={rate._id}>
                  {rate.itemName} — {formatCurrency(rate.rate)} / {rate.unit}
                </option>
              ))}
            </select>

            <p>
              Rate Source:{" "}
              <strong>
                {item.rateSource === "saved"
                  ? "Linked Saved Rate"
                  : "Manual Rate"}
              </strong>
            </p>

            <label>Item Name</label>
            <input
              type="text"
              placeholder="e.g. Cement"
              value={item.itemName}
              onChange={(e) =>
                handleItemChange(index, "itemName", e.target.value)
              }
              required
            />

            <label>Category</label>
            <select
              value={item.category}
              onChange={(e) =>
                handleItemChange(index, "category", e.target.value)
              }
            >
              <option value="Material">Material</option>
              <option value="Labor">Labor</option>
              <option value="Equipment">Equipment</option>
              <option value="Other">Other</option>
            </select>

            <label>Unit</label>
            <select
              value={item.unit}
              onChange={(e) =>
                handleItemChange(index, "unit", e.target.value)
              }
            >
              <option value="Bag">Bag</option>
              <option value="Kg">Kg</option>
              <option value="Ton">Ton</option>
              <option value="CFT">CFT</option>
              <option value="SFT">SFT</option>
              <option value="RFT">RFT</option>
              <option value="Nos">Nos</option>
              <option value="Lump Sum">Lump Sum</option>
            </select>

            <label>Quantity</label>
            <input
              type="number"
              min="0"
              step="any"
              placeholder="Enter quantity"
              value={item.quantity}
              onChange={(e) =>
                handleItemChange(index, "quantity", e.target.value)
              }
              required
            />

            <label>Rate (PKR)</label>
            <input
              type="number"
              min="0"
              step="any"
              placeholder="Enter rate"
              value={item.rate}
              onChange={(e) =>
                handleItemChange(index, "rate", e.target.value)
              }
              required
            />

            <p>
              Amount:{" "}
              <strong>
                {formatCurrency(
                  Number(item.quantity || 0) * Number(item.rate || 0)
                )}
              </strong>
            </p>

            <button
              type="button"
              className="delete-btn"
              onClick={() => removeItem(index)}
              disabled={items.length === 1}
            >
              Remove Item
            </button>
          </div>
        ))}

        <button type="button" className="view-btn" onClick={addItem}>
          + Add Another Item
        </button>

        <div className="boq-total">
          <h3>Total BOQ Amount</h3>
          <h2>{formatCurrency(totalAmount)}</h2>
        </div>

        <button type="submit" disabled={loading || generating}>
          {loading ? "Saving..." : "Save BOQ"}
        </button>
      </form>

      <div className="saved-boqs">
        <h3>Saved BOQs</h3>

        {boqs.length === 0 ? (
          <p>No BOQs created yet.</p>
        ) : (
          boqs.map((boq) => (
            <div className="boq-saved-card" key={boq._id}>
              <div className="boq-saved-header">
                <div>
                  <h4>{boq.project?.projectName || "Project"}</h4>
                  <p>{boq.project?.city || "City not available"}</p>
                  <p>Total Items: {boq.items.length}</p>
                </div>

                <strong className="boq-saved-total">
                  {formatCurrency(boq.totalAmount)}
                </strong>
              </div>

              <div className="boq-phase-summary">
                <h5>Construction Phase Cost Summary</h5>

                {(boq.phaseSummary || []).map((phase) => (
                  <div className="boq-phase-row" key={phase.phase}>
                    <span>{phase.phaseName}</span>
                    <span>{phase.itemCount} items</span>
                    <strong>{formatCurrency(phase.totalAmount)}</strong>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default BOQManagement;
