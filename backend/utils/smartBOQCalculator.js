
const constructionItems = [
  // PHASE 1: APPROVALS & EARTHWORK
  { itemName: "Site Clearing", phase: "approvals_earthwork", category: "Labor", unit: "SFT", factor: 1 },
  { itemName: "Excavation", phase: "approvals_earthwork", category: "Labor", unit: "CFT", factor: 0.35 },
  { itemName: "Earth Filling", phase: "approvals_earthwork", category: "Material", unit: "CFT", factor: 0.12 },
  { itemName: "PCC Foundation", phase: "approvals_earthwork", category: "Material", unit: "CFT", factor: 0.08 },
  { itemName: "Anti Termite Treatment", phase: "approvals_earthwork", category: "Material", unit: "SFT", factor: 1 },
  { itemName: "Foundation Waterproofing", phase: "approvals_earthwork", category: "Material", unit: "SFT", factor: 0.15 },
  { itemName: "DPC Work", phase: "approvals_earthwork", category: "Material", unit: "SFT", factor: 0.08 },
  { itemName: "Foundation Backfilling", phase: "approvals_earthwork", category: "Labor", unit: "CFT", factor: 0.20 },

  // PHASE 2: GREY STRUCTURE
  { itemName: "RCC Concrete", phase: "grey_structure", category: "Material", unit: "CFT", factor: 0.45 },
  { itemName: "Grade 60 Steel", phase: "grey_structure", category: "Material", unit: "Kg", factor: 3.5 },
  { itemName: "Brick Masonry", phase: "grey_structure", category: "Material", unit: "Nos", factor: 8 },
  { itemName: "Cement for Masonry", phase: "grey_structure", category: "Material", unit: "Bag", factor: 0.018 },
  { itemName: "Sand for Masonry", phase: "grey_structure", category: "Material", unit: "CFT", factor: 0.045 },
  { itemName: "Crush for Concrete", phase: "grey_structure", category: "Material", unit: "CFT", factor: 0.25 },
  { itemName: "Shuttering", phase: "grey_structure", category: "Labor", unit: "SFT", factor: 0.75 },
  { itemName: "Roof Slab Concrete", phase: "grey_structure", category: "Material", unit: "CFT", factor: 0.12 },

  // PHASE 3: CONCEALED MEP
  { itemName: "Electrical Conduit", phase: "concealed_mep", category: "Material", unit: "RFT", factor: 0.35 },
  { itemName: "Electrical Wiring", phase: "concealed_mep", category: "Material", unit: "RFT", factor: 1.5 },
  { itemName: "Switch Boxes", phase: "concealed_mep", category: "Material", unit: "Nos", factor: 0.025 },
  { itemName: "Distribution Board", phase: "concealed_mep", category: "Material", unit: "Nos", factor: 0.002 },
  { itemName: "Water Supply Pipes", phase: "concealed_mep", category: "Material", unit: "RFT", factor: 0.18 },
  { itemName: "Drainage Pipes", phase: "concealed_mep", category: "Material", unit: "RFT", factor: 0.12 },
  { itemName: "Sanitary Points", phase: "concealed_mep", category: "Labor", unit: "Nos", factor: 0.015 },
  { itemName: "Plumbing Labor", phase: "concealed_mep", category: "Labor", unit: "Lump Sum", factor: 0.02 },

  // PHASE 4: TURNKEY FINISHING
  { itemName: "Floor Tiles", phase: "turnkey_finishing", category: "Material", unit: "SFT", factor: 0.75 },
  { itemName: "Wall Tiles", phase: "turnkey_finishing", category: "Material", unit: "SFT", factor: 0.35 },
  { itemName: "Internal Plaster", phase: "turnkey_finishing", category: "Labor", unit: "SFT", factor: 2.5 },
  { itemName: "External Plaster", phase: "turnkey_finishing", category: "Labor", unit: "SFT", factor: 0.65 },
  { itemName: "Paint Work", phase: "turnkey_finishing", category: "Material", unit: "SFT", factor: 2.5 },
  { itemName: "Doors", phase: "turnkey_finishing", category: "Material", unit: "Nos", factor: 0.008 },
  { itemName: "Windows", phase: "turnkey_finishing", category: "Material", unit: "SFT", factor: 0.12 },
  { itemName: "Kitchen & Bathroom Fixtures", phase: "turnkey_finishing", category: "Material", unit: "Nos", factor: 0.02 },
];

const round = (value) => Number(value.toFixed(2));

// STEEL BBS CALCULATOR
const calculateSteelBBS = (bars = []) => {
  if (!Array.isArray(bars)) {
    throw new Error("Steel bars must be provided as an array.");
  }

  const allowedDiameters = [8, 10, 12, 16];

  const results = bars.map((bar) => {
    const diameter = Number(bar.diameter);
    const quantity = Number(bar.quantity);
    const length = Number(bar.length);

    if (!allowedDiameters.includes(diameter)) {
      throw new Error("Steel diameter must be 8, 10, 12, or 16 mm.");
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error("Bar quantity must be a positive whole number.");
    }

    if (!Number.isFinite(length) || length <= 0) {
      throw new Error("Bar length must be greater than zero.");
    }

    const unitWeight = (diameter * diameter) / 162;
    const totalLength = quantity * length;

    return {
      diameter,
      quantity,
      lengthPerBar: length,
      totalLength: round(totalLength),
      unitWeightKgPerMeter: round(unitWeight),
      totalWeightKg: round(totalLength * unitWeight),
    };
  });

  return {
    bars: results,
    totalWeightKg: round(
      results.reduce((sum, item) => sum + item.totalWeightKg, 0)
    ),
    note: "Preliminary theoretical steel weight. Confirm bar schedule, hooks, bends, laps and cutting lengths from structural drawings.",
  };
};

// CONCRETE MIX CALCULATOR
const calculateConcreteMix = ({
  wetVolumeCft,
  mixRatio = "1:2:4",
}) => {
  const volume = Number(wetVolumeCft);

  const ratios = {
    "1:4:8": [1, 4, 8],
    "1:2:4": [1, 2, 4],
    "1:1.5:3": [1, 1.5, 3],
  };

  if (!Number.isFinite(volume) || volume <= 0) {
    throw new Error("Concrete volume must be greater than zero.");
  }

  if (!Object.prototype.hasOwnProperty.call(ratios, mixRatio)) {
    throw new Error("Unsupported concrete mix ratio.");
  }

  const [cementPart, sandPart, crushPart] = ratios[mixRatio];
  const totalParts = cementPart + sandPart + crushPart;

  const dryVolume = volume * 1.54;
  const cementVolume = dryVolume * (cementPart / totalParts);
  const sandVolume = dryVolume * (sandPart / totalParts);
  const crushVolume = dryVolume * (crushPart / totalParts);

  const cementBags = cementVolume / 1.25;

  return {
    wetVolumeCft: round(volume),
    dryVolumeCft: round(dryVolume),
    mixRatio,
    cementBags: round(cementBags),
    sandCft: round(sandVolume),
    crushCft: round(crushVolume),
    note: "Approximate material calculation. Confirm mix design and specifications with the project engineer.",
  };
};

// SMART 4-PHASE BOQ GENERATOR
const generateSmartBOQ = ({
  coveredArea,
  floorCount = 1,
  wastageBuffer = 5,
  finishTier = "Standard Turnkey",
}) => {
  const area = Number(coveredArea);
  const floors = Number(floorCount);
  const wastage = Number(wastageBuffer);

  const allowedFinishTiers = [
    "Grey Structure Only",
    "Standard Turnkey",
    "Luxury Turnkey",
  ];

  if (!Number.isFinite(area) || area <= 0) {
    throw new Error("Valid covered area is required.");
  }

  if (!Number.isInteger(floors) || floors < 1 || floors > 10) {
    throw new Error("Floor count must be between 1 and 10.");
  }

  if (!Number.isFinite(wastage) || wastage < 0 || wastage > 20) {
    throw new Error("Wastage buffer must be between 0 and 20.");
  }

  if (!allowedFinishTiers.includes(finishTier)) {
    throw new Error("Invalid project finish tier.");
  }

  // Grey Structure Only excludes Phase 4 finishing items.
  const selectedItems = constructionItems.filter((item) => {
    if (finishTier === "Grey Structure Only") {
      return item.phase !== "turnkey_finishing";
    }

    return true;
  });

  const items = selectedItems.map((item) => {
    const baseQuantity = area * item.factor;
    const quantity = baseQuantity * (1 + wastage / 100);

    return {
      itemName: item.itemName,
      phase: item.phase,
      category: item.category,
      unit: item.unit,
      quantity: round(quantity),
      baseQuantity: round(baseQuantity),
      wastageQuantity: round(quantity - baseQuantity),
      rate: 0,
      amount: 0,
    };
  });

  const phases = [
    "approvals_earthwork",
    "grey_structure",
    "concealed_mep",
    "turnkey_finishing",
  ];

  const phaseSummary = phases.map((phase) => {
    const phaseItems = items.filter((item) => item.phase === phase);

    return {
      phase,
      itemCount: phaseItems.length,
      totalQuantityItems: phaseItems.length,
    };
  });

  return {
    coveredArea: area,
    floorCount: floors,
    wastageBuffer: wastage,
    finishTier,
    totalItems: items.length,
    items,
    phaseSummary,
    note:
      finishTier === "Grey Structure Only"
        ? "Grey Structure Only selected. Phase 4 finishing items are excluded. Preliminary area-based estimates; verify against project drawings."
        : "Preliminary area-based estimates. Finish tier identifies project scope; luxury material specifications and rates must be selected separately. Verify quantities against project drawings.",
  };
};

module.exports = {
  constructionItems,
  generateSmartBOQ,
  calculateSteelBBS,
  calculateConcreteMix,
};
