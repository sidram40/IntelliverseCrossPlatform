import React, { useState } from 'react'
import { Text, View } from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker'
import ModalDropdown from 'react-native-modal-dropdown';

const RenderListItem = ({ label }) => {


    return (
        <View
            style={{}}
        >
            <Text


            >
                {""}
                {label}
            </Text>

        </View>
    );
};

const CustomDropdown = ({ label, data }) => {
    const [openRepresent, setopenRepresent] = useState(false)
    return (
        <View
            style={{ marginTop: 20, color: 'red' }}
        >
            <ModalDropdown
                style={{}}

                placeholder={label}
                renderListItem={(props) => <RenderListItem {...props} />}
                open={openRepresent}
                items={data}
                setOpen={setopenRepresent}
            />
        </View>
    )
}

export default CustomDropdown