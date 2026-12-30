import mongoose from "mongoose";

const portfolioItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    summary: {
      type: String,
      required: true,
      trim: true,
    },
    toolsUsed: [
      {
        type: String,
        trim: true,
      },
    ],
    outcome: {
      type: String,
      trim: true,
    },
  },
  { _id: false }
);

const profileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    headline: {
      type: String,
      trim: true,
      default: "Data Analyst & BI Specialist",
    },
    skills: {
      type: [String],
      default: [
        "Microsoft Power BI",
        "Microsoft Excel",
        "SQL",
        "Tableau",
        "Alteryx",
        "Microsoft Fabric",
        "Smartsheet",
        "Data Analysis",
        "Data Analytics",
        "Data Visualization",
      ],
    },
    services: {
      type: [String],
      default: [
        "Dashboards",
        "DAX",
        "Power Query",
        "KPI Reporting",
        "Data Modeling",
        "ETL",
        "Business Intelligence",
        "Reporting Automation",
        "Data Cleaning",
      ],
    },
    portfolio: {
      type: [portfolioItemSchema],
      default: [],
    },
    industries: {
      type: [String],
      default: [],
    },
    budget: {
      minHourlyRate: {
        type: Number,
        default: 0,
      },
      minFixedBudget: {
        type: Number,
        default: 0,
      },
      currency: {
        type: String,
        default: "USD",
      },
    },
    exclusions: {
      type: [String],
      default: [
        "unpaid tests",
        "academic cheating",
        "vague requirements",
        "suspicious requests",
        "off-platform communication before contract",
      ],
    },
    proposalPreferences: {
      tone: {
        type: String,
        default: "concise and direct",
        trim: true,
      },
      matchThreshold: {
        type: Number,
        default: 70,
        min: 0,
        max: 100,
      },
      strictFactsOnly: {
        type: Boolean,
        default: true,
      },
    },
  },
  { timestamps: true }
);

const Profile = mongoose.model("Profile", profileSchema);

export default Profile;