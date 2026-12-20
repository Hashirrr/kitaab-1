import { useFormik } from 'formik';
import { ModalTypes } from '@/constants/enums';
import { createDeedAddValidationSchema } from './validations';
import { DeedAddFormProps, DeedAddFormValues } from './interface';

export default function useDeedAddForm({ onSubmit, currentDeed, modalType, takenNames }: DeedAddFormProps) {
  return useFormik<DeedAddFormValues>({
    onSubmit,
    enableReinitialize: true,
    validationSchema: createDeedAddValidationSchema(takenNames),
    initialValues: modalType === ModalTypes.edit_deed ? { name: currentDeed?.name || '', description: currentDeed?.description || '' }: { name: '', description: '' } 
  });
}