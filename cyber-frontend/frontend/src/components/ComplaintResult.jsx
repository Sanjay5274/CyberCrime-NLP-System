import React from "react";
import { useComplaintStore } from "../../stores/useComplaintStore";

export default function ComplaintResult() {
    const { complaintResponse } = useComplaintStore();

    const { crime_type, is_cybercrime, confidence, solution, message } = complaintResponse;

    // Confidence percentage for the visual bar
    const confidencePercent = Math.round((confidence || 0) * 100);

    // Color scheme based on whether it's a cybercrime
    const statusColor = is_cybercrime ? "text-red-400" : "text-green-400";
    const statusBg = is_cybercrime ? "bg-red-500" : "bg-green-500";
    const barColor = is_cybercrime
        ? confidencePercent > 80 ? "bg-red-500" : "bg-yellow-500"
        : "bg-green-500";

    return (
        <div className="mt-8 bg-gray-900 p-6 rounded-2xl border border-gray-800 shadow-xl">
            <h3 className="text-2xl font-bold text-cyan-400 mb-4">Analysis Result</h3>

            {/* Message for invalid / rejected inputs */}
            {message && (
                <div className="mb-4 p-4 bg-yellow-900/30 border border-yellow-700/50 rounded-lg">
                    <p className="text-yellow-300 text-sm flex items-center gap-2">
                        <span className="text-lg">⚠️</span>
                        {message}
                    </p>
                </div>
            )}

            <div className="space-y-4">
                {/* Crime Type */}
                <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold text-white">Crime Type:</span>
                    <span className={`text-lg font-bold ${crime_type === "Unknown" ? "text-gray-400" : "text-yellow-400"}`}>
                        {crime_type || "Unknown"}
                    </span>
                </div>

                {/* Cybercrime Status */}
                <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold text-white">Is Cybercrime:</span>
                    <span className={`text-lg font-bold ${statusColor} flex items-center gap-2`}>
                        <span className={`inline-block w-2.5 h-2.5 rounded-full ${statusBg}`}></span>
                        {is_cybercrime ? "Yes" : "No"}
                    </span>
                </div>

                {/* Confidence Score */}
                {confidence !== undefined && confidence > 0 && (
                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-lg font-semibold text-white">Confidence:</span>
                            <span className="text-lg font-bold text-cyan-400">{confidencePercent}%</span>
                        </div>
                        <div className="w-full bg-gray-800 rounded-full h-3 overflow-hidden">
                            <div
                                className={`h-full rounded-full transition-all duration-700 ease-out ${barColor}`}
                                style={{ width: `${confidencePercent}%` }}
                            ></div>
                        </div>
                    </div>
                )}

                {/* Solution */}
                <div>
                    <span className="text-lg font-semibold text-white block mb-2">Suggested Action:</span>
                    <p className="text-gray-300 leading-relaxed bg-gray-800 p-4 rounded-lg">{solution}</p>
                </div>

                {/* Only show "Raise Official Complaint" if cybercrime detected */}
                {is_cybercrime && (
                    <div className="pt-4 border-t border-gray-800">
                        <button
                            onClick={() => window.dispatchEvent(new CustomEvent('open-detailed-form'))}
                            className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold py-3 rounded-xl transition shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2"
                        >
                            Raise Official Complaint
                        </button>
                        <p className="text-center text-gray-500 text-xs mt-3">
                            Clicking above will open a detailed form to file a formal investigation report.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}