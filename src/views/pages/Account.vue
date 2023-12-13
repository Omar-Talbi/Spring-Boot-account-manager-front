<template>
<div style="width: 100%">
    <v-data-table :headers="headers" :items="accounts" :hide-default-footer="true" sort-by="calories" class="elevation-1">
        <template v-slot:top>
            <v-toolbar flat>
                <v-toolbar-title>Accounts</v-toolbar-title>
                <v-divider class="mx-4" inset vertical></v-divider>
                <v-spacer></v-spacer>
                <v-dialog v-model="dialog" max-width="500px">
                    <template v-slot:activator="{ on, attrs }">
                        <v-btn color="primary" dark class="mb-2" v-bind="attrs" v-on="on">
                            New Account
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
                                        <v-col cols="12" sm="12" md="12">
                                            <v-autocomplete :disabled="editedIndex != -1" v-model="select" :loading="loading" :items="items" :search-input.sync="search" @input="doneSearching()" cache-items flat hide-no-data hide-details label="Client Id Number (Cin)"></v-autocomplete>
                                        </v-col>
                                        <template v-if="enableOperation">
                                            <v-col cols="12" sm="6" md="6">
                                                <v-text-field :rules="rules" v-model="editedItem.client.firstName" disabled label="FirstName"></v-text-field>
                                            </v-col>
                                            <v-col cols="12" sm="6" md="6">
                                                <v-text-field :rules="rules" v-model="editedItem.client.lastName" disabled label="LastName"></v-text-field>
                                            </v-col>
                                            <v-col cols="12" sm="6" md="6">
                                                <v-text-field :rules="numberRules" v-model="editedItem.rib" type="number" label="Rib"></v-text-field>
                                            </v-col>
                                            <v-col cols="12" sm="6" md="6">
                                                <v-text-field  :rules="numberRules" v-model="editedItem.solde" type="number" label="Balance"></v-text-field>
                                            </v-col>
                                        </template>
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
                            <v-btn color="blue darken-1" text @click="closeDelete">Cancel</v-btn>
                            <v-btn color="blue darken-1" text @click="deleteItemConfirm">OK</v-btn>
                            <v-spacer></v-spacer>
                        </v-card-actions>
                    </v-card>
                </v-dialog>
            </v-toolbar>
        </template>
        <template v-slot:item.client="{ item }">
            {{ item.client.firstName != null  && item.client.lastName !=null ?  item.client.firstName + " " + item.client.lastName :"" }}
        </template>
        <template v-slot:item.createdAt="{ item }">
            {{ item.createdAt | formatDate }}
        </template>
        <template v-slot:item.updatedAt="{ item }">
            {{ item.updatedAt | formatDate }}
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
import {
    accountService
} from "../../_services";
import {
    clientService
} from "../../_services";
import moment from "moment";
export default {
    data: () => ({
        loading: false,
        items: [],
        search: null,
        select: null,
        enableOperation: false,
        clients: [],
        dialog: false,
        dialogDelete: false,
        rules: [
            v => !!v || 'This field is required',
        ],
        numberRules: [
            v => !!v || 'This field is required',
            v => /^\d+$/.test(v) ||'This field only accept numbers',
        ],
        headers: [{
                text: "Id",
                align: "start",
                sortable: false,
                value: "id",
            },
            {
                text: "Rib",
                value: "rib",
            },
            {
                text: "Client",
                value: "client",
            },
            {
                text: "Cin",
                value: "client.cin",
            },
            {
                text: "Balance",
                value: "solde",
            },
            {
                text: "createdAt",
                value: "createdAt",
            },
            {
                text: "updatedAt",
                value: "updatedAt",
            },
            {
                text: "Actions",
                value: "actions",
                sortable: false,
            },
        ],
        accounts: [],
        editedIndex: -1,
        editedItem: {
            solde: null,
            rib: null,
            client: {
                cin: "",
                firstName: "",
                lastName: "",
            },
            updatedAt: null,
            createdAt: null,
        },
        defaultItem: {
            solde: 0,
            rib: "",
            client: {
                cin: "",
                firstName: "",
                lastName: "",
            },
            updatedAt: null,
            createdAt: null,
        },
    }),

    computed: {
        formTitle() {
            return this.editedIndex === -1 ? "New Account" : "Edit Account";
        },
    },

    watch: {
        dialog(val) {
            val || this.close();
        },
        dialogDelete(val) {
            val || this.closeDelete();
        },
        search(val) {
            val && val !== this.select && this.querySelections(val);
        },
    },

    created() {
        this.initialize();
    },
    filters: {
        formatDate: function (value) {
            if (value) return moment(String(value)).format("MM-DD-YYYY");
        },
    },
    methods: {
        initialize() {
            accountService.getAll().then((response) => {
                this.accounts = response.sort((a, b) => {
                    if (a.id > b.id)
                        return 1;
                    if (a.id < b.id)
                        return -1;
                    return 0;
                });
            });
        },

        editItem(item) {
            this.editedIndex = this.accounts.indexOf(item);
            this.editedItem = Object.assign({}, item);
            this.items.push(this.editedItem.client.cin)
            this.select = this.editedItem.client.cin
            this.enableOperation = true;
            this.dialog = true;
        },
       
        deleteItem(item) {
            this.editedIndex = this.accounts.indexOf(item);
            this.editedItem = Object.assign({}, item);
            this.dialogDelete = true;
        },

        deleteItemConfirm() {
            accountService.deleteAccount(this.editedItem.id).then(() => {
                this.accounts.splice(this.editedIndex, 1);
                this.closeDelete();
            });
        },

        close() {
            this.dialog = false;
            this.$nextTick(() => {
                this.editedItem = Object.assign({}, this.defaultItem);
                this.editedIndex = -1;
                this.enableOperation = false
                this.select = ""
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
                Object.assign(this.accounts[this.editedIndex], this.editedItem);
                accountService.save(this.editedItem).then((response) => {
                    this.accounts[this.editedIndex] = response.data;
                });
            } else {
                accountService.save(this.editedItem).then((response) => {
                    this.accounts.push(response.data);
                });
            }
            this.close();
        },
        querySelections(v) {
            this.loading = true;
            clientService.searchByCin(v).then((response) => {
                this.clients = response.data;
                this.items = response.data.map((item) => {
                    this.loading = false;
                    return item.cin;
                });
            });
        },
        doneSearching() {
            const client = this.clients.filter((obj) => {
                return obj.cin === this.select;
            });
            if (client.length === 0) {
                this.editedItem.client = {
                    firstName: "",
                    lastName: "",
                    cin: "",
                };
                this.enableOperation = false;
                return;
            }
            this.editedItem.client = client[0];
            this.enableOperation = true;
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
