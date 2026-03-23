import React, { createContext, useState, useEffect } from 'react';
import { BASE_URL } from '@/config/config.js';
import { get } from '@/service/request.js';
import PropTypes from 'prop-types';

export const AgingDataContext = createContext();

export const AgingDataProvider = ({ children }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await get(`${BASE_URL}/aging/all_requests`, {});
      const formattedData = res.map((item) => ({
        sampleGrade: item.sample_grade,
        lastUpdated: item.last_updated,
        data: item.data.map((subItem) => ({
          id: subItem.id,
          agingType: subItem.aging_type,
          fluidGrade: subItem.fluid_grade,
          sampleType: subItem.sample_type,
          temperature: subItem.temperature,
          additionalDetails: subItem.additional_details,
          samplingTime: subItem.sampling_time,
          testDate: subItem.test_date,
          lotNumber: subItem.lot_number,
          testId: subItem.test_id,
          supplier: subItem.supplier,
          tensileModulusMean: subItem.tensile_modulus_mean,
          tensileModulusStd: subItem.tensile_modulus_std,
          tensileStressAtBreakMean: subItem.tensile_stress_break_mean,
          tensileStressAtBreakStd: subItem.tensile_stress_break_std,
          tensileStrainAtBreakMean: subItem.tensile_strain_break_mean,
          tensileStrainAtBreakStd: subItem.tensile_strain_break_std,
          tensileStressAtYieldMean: subItem.tensile_stress_yield_mean,
          tensileStressAtYieldStd: subItem.tensile_stress_yield_std,
          tensileStrainAtYieldMean: subItem.tensile_strain_yield_mean,
          tensileStrainAtYieldStd: subItem.tensile_strain_yield_std,
          charpyImpactStrengthNotchedMean: subItem.charpy_notched_mean,
          charpyImpactStrengthNotchedStd: subItem.charpy_notched_std,
          charpyImpactStrengthUnnotchedMean: subItem.charpy_unnotched_mean,
          charpyImpactStrengthUnnotchedStd: subItem.charpy_unnotched_std,
          izodImpactStrengthNotchedMean: subItem.izod_notched_mean,
          izodImpactStrengthNotchedStd: subItem.izod_notched_std,
          izodImpactStrengthUnnotchedMean: subItem.izod_unnotched_mean,
          izodImpactStrengthUnnotchedStd: subItem.izod_unnotched_std,
          flexuralModulusMean: subItem.flexural_modulus_mean,
          flexuralModulusStd: subItem.flexural_modulus_std,
          flexuralStressAtBreakMean: subItem.flexural_stress_break_mean,
          flexuralStressAtBreakStd: subItem.flexural_stress_break_std,
          flexuralStrainAtBreakMean: subItem.flexural_strain_break_mean,
          flexuralStrainAtBreakStd: subItem.flexural_strain_break_std,
        })),
      }));
      setData(formattedData);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <AgingDataContext.Provider value={{ data, loading, fetchData }}>
      {children}
    </AgingDataContext.Provider>
  );
};

AgingDataProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
