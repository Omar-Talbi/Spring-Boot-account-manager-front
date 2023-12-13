<template>
<div style="width: 100%">
    <v-data-table :headers="headers" :items="clients"  :hide-default-footer="true" sort-by="calories" class="elevation-1">
        <template v-slot:top>
            <v-toolbar flat>
                <v-toolbar-title>Clients List</v-toolbar-title>
                <v-divider class="mx-4" inset vertical></v-divider>
                <v-spacer></v-spacer>
                <v-dialog v-model="dialog" max-width="500px">
                    <template v-slot:activator="{ on, attrs }">
                        <v-btn color="primary" dark class="mb-2" v-bind="attrs" v-on="on">
                            New Client
                        </v-btn>
                    </template>
                    <v-card>
                        <v-card-title>
                            <span class="text-h5">{{ formTitle }}</span>
                        </v-card-title>

                        <v-card-text>
                            <v-container>
                                <v-form ref="form" v-model="valid" lazy-validation>
                                    <v-row>
                                        <v-col cols="12" sm="6" md="6">
                                            <v-text-field :rules="rules" v-model="editedItem.firstName" label="FirstName"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" sm="6" md="6">
                                            <v-text-field :rules="rules" v-model="editedItem.lastName" label="LastName"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" sm="6" md="6">
                                            <v-text-field :rules="cinRules" type="number" v-model="editedItem.cin" label="Cin"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" sm="6" md="6">
                                            <v-menu ref="menu" v-model="menu" :close-on-content-click="false" :return-value.sync="date" transition="scale-transition" offset-y min-width="auto">
                                                <template v-slot:activator="{ on, attrs }">
                                                    <v-text-field :rules="rules" v-model="editedItem.birthDate" label="BirthDay" prepend-icon="mdi-calendar" readonly v-bind="attrs" v-on="on"></v-text-field>
                                                </template>
                                                <v-date-picker v-model="editedItem.birthDate" no-title scrollable>
                                                    <v-spacer></v-spacer>
                                                    <v-btn text color="primary" @click="$refs.menu.save(editedItem.birthDate)">
                                                        OK
                                                    </v-btn>
                                                    <v-btn text color="primary" @click="menu = false">
                                                        Cancel
                                                    </v-btn>
                                                </v-date-picker>
                                            </v-menu>
                                        </v-col>
                                        <v-col cols="12" sm="12" md="12">
                                            <v-text-field type="email" :rules="emailRules" v-model="editedItem.email" label="Mail"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" sm="6" md="6">
                                            <v-text-field type="number" :rules="phoneRules" v-model="editedItem.phone" label="Phone Number"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" sm="6" md="6">
                                            <v-text-field :rules="rules" v-model="editedItem.adress" label="Adress"></v-text-field>
                                        </v-col>
                                    </v-row>
                                </v-form>
                            </v-container>
                        </v-card-text>

                        <v-card-actions>
                            <v-spacer></v-spacer>
                            <v-btn color="blue darken-1" text @click="save"> Save </v-btn>
                            <v-btn color="blue darken-1" text @click="close">
                                Cancel
                            </v-btn>
                        </v-card-actions>
                    </v-card>
                </v-dialog>
                <v-dialog v-model="dialogDelete" max-width="500px">
                    <v-card>
                        <v-card-title class="text-h5">Warning</v-card-title>
                        <v-card-text class="warning-msg">Are you sure you want to delete this item ?</v-card-text>
                        <v-card-actions>
                            <v-spacer></v-spacer>
                            <v-btn color="red darken-1" text @click="deleteItemConfirm">OK</v-btn>
                            <v-btn color="blue darken-1" text @click="closeDelete">Cancel</v-btn>
                            <v-spacer></v-spacer>
                        </v-card-actions>
                    </v-card>
                </v-dialog>
            </v-toolbar>
        </template>
        <template v-slot:item.actions="{ item }">
            <v-icon small class="mr-2" @click="editItem(item)"> mdi-pencil </v-icon>
            <v-icon small @click="deleteItem(item)"> mdi-delete </v-icon>
        </template>
        <template v-slot:no-data>
            <v-btn color="primary" @click="initialize"> Reset </v-btn>
        </template>
    </v-data-table>
</div>
</template>

<script>
/* eslint-disable */
import {
    clientService
} from "../../_services";
export default {
    data: () => ({
        menu: false,
        date: null,
        dialog: false,
        dialogDelete: false,
        valid: true,
        rules: [
            v => !!v || 'Required',
        ],
        cinRules: [
            (value) => !!value || "Required.",
            (value) => (value || "").length == 8 || "Cin Must be 8 characters",
        ],
        phoneRules: [
            (value) => !!value || "Required.",
            (value) => (value || "").length == 8 || "Phone number Must be 8 characters",
        ],
        emailRules: [
            v => !!v || 'E-mail is required',
            v => /.+@.+\..+/.test(v) || 'E-mail must be valid',
        ],
        headers: [{
                text: "id",
                align: "start",
                sortable: false,
                value: "id",
            },
            {
                text: "Cin",
                value: "cin",
            },
            {
                text: "firstName",
                value: "firstName",
            },
            {
                text: "lastName",
                value: "lastName",
            },
            {
                text: "birthDay",
                value: "birthDate",
            },
            {
                text: "Phone Number",
                value: "phone",
            },
            {
                text: "Adress",
                value: "adress",
            },
            {
                text: "Actions",
                value: "actions",
                sortable: false,
            },
        ],
        clients: [],
        editedIndex: -1,
        editedItem: {
            firstName: "",
            lastName: "",
            email: "",
            birthDate: null,
            cin: "",
            phone: "",
            adress: "",
        },
        defaultItem: {
            firstName: "",
            lastName: "",
            email: "",
            birthDate: null,
            cin: "",
            phone: "",
            adress: "",
        },
    }),

    computed: {
        formTitle() {
            return this.editedIndex === -1 ? "New Client" : "Edit Client";
        },
    },

    watch: {
        dialog(val) {
            val || this.close();
        },
        dialogDelete(val) {
            val || this.closeDelete();
        },
    },

    created() {
        this.initialize();
    },

    methods: {
        initialize() {
            clientService.getAll().then((response) => {
                this.clients = response;
            });
        },
        editItem(item) {
            this.editedIndex = this.clients.indexOf(item);
            this.editedItem = Object.assign({}, item);
            this.dialog = true;
        },

        deleteItem(item) {
            this.editedIndex = this.clients.indexOf(item);
            this.editedItem = Object.assign({}, item);
            this.dialogDelete = true;
        },

        deleteItemConfirm() {
            clientService.deleteClient(this.editedItem.id).then(() => {
                this.clients.splice(this.editedIndex, 1);
                this.closeDelete();
            });
        },

        close() {
            this.dialog = false;
            this.$nextTick(() => {
                this.editedItem = Object.assign({}, this.defaultItem);
                this.editedIndex = -1;
            });
        },

        closeDelete() {
            this.dialogDelete = false;
            this.$nextTick(() => {
                this.editedItem = Object.assign({}, this.defaultItem);
                this.editedIndex = -1;
            });
        },

        save() {
            if (!this.$refs['form'].validate())
                return
            if (this.editedIndex > -1) {
                clientService.save(this.editedItem).then(() => {
                    this.clients = this.initialize();
                });
            } else {
                clientService.save(this.editedItem).then((response) => {
                    this.clients.push(response.data);
                });
            }
            this.close();
        },
    },
};
</script>

<style>
.v-card__title.text-h5 {
    background: #b54b4b;
    color: white;
}

.warning-msg {
    position: relative;
    top: 23px;
    margin-bottom: 10px;
}

/* Chrome, Safari, Edge, Opera */
input::-webkit-outer-spin-button,
input::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
}

/* Firefox */
input[type="number"] {
    -moz-appearance: textfield;
}
</style>
